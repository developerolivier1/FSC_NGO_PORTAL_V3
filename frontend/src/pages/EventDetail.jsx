import React, { useState, useEffect, useContext } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { AuthContext, ToastContext } from '../App'
import LikeButton from '../components/LikeButton'
import ShareButton from '../components/ShareButton'
import CommentSection from '../components/CommentSection'
import Loading from '../components/Loading'

function EventDetail() {
  const { slug } = useParams()
  const { user } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' })

  useEffect(() => {
    fetchEvent()
  }, [slug])

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/slug/${slug}`)
      setEvent(res.data.data)
    } catch (error) {
      console.error('Failed to fetch event')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setRegistering(true)

    try {
      await api.post(`/events/${event.id}/register`, {
        participant_name: user?.name || formData.name,
        participant_email: user?.email || formData.email,
        participant_phone: formData.phone
      })
      showToast('Registered successfully!', 'success')
      fetchEvent()
    } catch (error) {
      showToast(error.response?.data?.message || 'Registration failed', 'error')
    } finally {
      setRegistering(false)
    }
  }

  if (loading) return <Loading />

  if (!event) {
    return (
      <div className="container py-5 text-center">
        <h2>Event not found</h2>
        <Link to="/events" className="btn btn-primary mt-3">Back to Events</Link>
      </div>
    )
  }

  const isFull = event.max_participants && event.current_participants >= event.max_participants

  return (
    <div className="container py-5 fade-in">
      <div className="row">
        <div className="col-lg-8">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/">Home</Link></li>
              <li className="breadcrumb-item"><Link to="/events">Events</Link></li>
              <li className="breadcrumb-item active">{event.title}</li>
            </ol>
          </nav>

          {event.image && (
            <img src={event.image} alt={event.title} className="img-fluid rounded mb-4 w-100" style={{ maxHeight: '400px', objectFit: 'cover' }} />
          )}

          <h1 className="mb-3">{event.title}</h1>

          <div className="d-flex flex-wrap gap-3 text-muted mb-4">
            <span><i className="bi bi-calendar me-1"></i>{new Date(event.date).toLocaleString()}</span>
            <span><i className="bi bi-geo-alt me-1"></i>{event.location}</span>
            <span><i className="bi bi-person me-1"></i>{event.author_name}</span>
            {event.max_participants && (
              <span><i className="bi bi-people me-1"></i>{event.current_participants}/{event.max_participants} participants</span>
            )}
          </div>

          <div className="article-content mb-4">
            {event.description.split('\n').map((paragraph, i) => (
              paragraph.trim() && <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2 mb-4">
            <LikeButton 
              contentId={event.id} 
              contentType="event" 
              initialLiked={false}
              initialCount={event.likes_count}
            />
            <ShareButton url={`/events/${event.slug}`} title={event.title} />
          </div>

          <hr />

          <CommentSection contentId={event.id} contentType="event" />
        </div>

        <div className="col-lg-4">
          <div className="card sticky-top" style={{ top: '80px' }}>
            <div className="card-body">
              <h5 className="card-title"><i className="bi bi-calendar-check me-2"></i>Event Details</h5>
              
              <div className="mb-3">
                <strong><i className="bi bi-calendar me-2 text-primary"></i>Date & Time</strong>
                <p className="ms-4 mb-0">{new Date(event.date).toLocaleString()}</p>
              </div>

              <div className="mb-3">
                <strong><i className="bi bi-geo-alt me-2 text-danger"></i>Location</strong>
                <p className="ms-4 mb-0">{event.location}</p>
              </div>

              {event.max_participants && (
                <div className="mb-4">
                  <strong><i className="bi bi-people me-2 text-info"></i>Availability</strong>
                  <div className="progress mt-2" style={{ height: '8px' }}>
                    <div 
                      className={`progress-bar ${isFull ? 'bg-danger' : 'bg-success'}`}
                      style={{ width: `${(event.current_participants / event.max_participants) * 100}%` }}
                    ></div>
                  </div>
                  <small className="text-muted">{event.max_participants - event.current_participants} spots left</small>
                </div>
              )}

              {isFull ? (
                <button className="btn btn-secondary w-100" disabled>
                  Event Full
                </button>
              ) : (
                <button className="btn btn-primary w-100" data-bs-toggle="modal" data-bs-target="#registerModal">
                  <i className="bi bi-ticket me-2"></i>Register Now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="modal fade" id="registerModal" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Register for Event</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form onSubmit={handleRegister}>
              <div className="modal-body">
                {!user && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                      />
                    </div>
                  </>
                )}
                <div className="mb-3">
                  <label className="form-label">Phone (Optional)</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={registering}>
                  {registering ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-check2 me-2"></i>}
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetail
