import React, { useState, useEffect, useContext } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { AuthContext, ToastContext } from '../App'
import LikeButton from '../components/LikeButton'
import ShareButton from '../components/ShareButton'
import CommentSection from '../components/CommentSection'
import Loading from '../components/Loading'

function ProgramDetail() {
  const { slug } = useParams()
  const { user } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const navigate = useNavigate()
  const [program, setProgram] = useState(null)
  const [loading, setLoading] = useState(true)
  const [donating, setDonating] = useState(false)

  useEffect(() => {
    fetchProgram()
  }, [slug])

  const fetchProgram = async () => {
    try {
      const res = await api.get(`/programs/slug/${slug}`)
      setProgram(res.data.data)
    } catch (error) {
      console.error('Failed to fetch program')
    } finally {
      setLoading(false)
    }
  }

  const handleDonate = () => {
    if (!user) {
      showToast('Please login to donate', 'info')
      navigate('/login')
      return
    }
    navigate(`/donate?program=${program.id}`)
  }

  if (loading) return <Loading />

  if (!program) {
    return (
      <div className="container py-5 text-center">
        <h2>Program not found</h2>
        <Link to="/programs" className="btn btn-primary mt-3">Back to Programs</Link>
      </div>
    )
  }

  const progress = program.goal_amount > 0 ? Math.min((program.raised_amount / program.goal_amount) * 100, 100) : 0

  return (
    <div className="container py-5 fade-in">
      <div className="row">
        <div className="col-lg-8">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/">Home</Link></li>
              <li className="breadcrumb-item"><Link to="/programs">Programs</Link></li>
              <li className="breadcrumb-item active">{program.title}</li>
            </ol>
          </nav>

          {program.image && (
            <img src={program.image} alt={program.title} className="img-fluid rounded mb-4 w-100" style={{ maxHeight: '400px', objectFit: 'cover' }} />
          )}

          <h1 className="mb-3">{program.title}</h1>

          <div className="d-flex flex-wrap gap-3 text-muted mb-4">
            <span><i className="bi bi-person me-1"></i>{program.author_name}</span>
            <span><i className="bi bi-calendar me-1"></i>{new Date(program.created_at).toLocaleDateString()}</span>
            {program.category_name && <span className="badge bg-primary">{program.category_name}</span>}
            <span className={`badge ${program.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{program.status}</span>
          </div>

          <div className="article-content mb-4">
            {program.description.split('\n').map((paragraph, i) => (
              paragraph.trim() && <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2 mb-4">
            <LikeButton 
              contentId={program.id} 
              contentType="program" 
              initialLiked={false}
              initialCount={program.likes_count}
            />
            <ShareButton url={`/programs/${program.slug}`} title={program.title} />
          </div>

          <hr />

          <CommentSection contentId={program.id} contentType="program" />
        </div>

        <div className="col-lg-4">
          <div className="card sticky-top" style={{ top: '80px' }}>
            <div className="card-body">
              <h5 className="card-title">Support This Program</h5>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span>Raised:</span>
                  <strong className="text-success">${(program.raised_amount || 0).toLocaleString()}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Goal:</span>
                  <strong>${(program.goal_amount || 0).toLocaleString()}</strong>
                </div>
              </div>
              <div className="progress mb-4" style={{ height: '10px' }}>
                <div className="progress-bar bg-success" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-muted text-center">{progress.toFixed(1)}% funded</p>
              <button 
                className="btn btn-success w-100" 
                onClick={handleDonate}
                disabled={donating}
              >
                <i className="bi bi-heart me-2"></i>Donate Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgramDetail
