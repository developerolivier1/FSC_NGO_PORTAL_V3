import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import LikeButton from '../components/LikeButton'
import ShareButton from '../components/ShareButton'
import CommentSection from '../components/CommentSection'
import Loading from '../components/Loading'

function ArticleDetail() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchArticle()
  }, [slug])

  const fetchArticle = async () => {
    try {
      const res = await api.get(`/articles/slug/${slug}`)
      setArticle(res.data.data)
    } catch (error) {
      console.error('Failed to fetch article')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />

  if (!article) {
    return (
      <div className="container py-5 text-center">
        <h2>Article not found</h2>
        <Link to="/articles" className="btn btn-primary mt-3">Back to Articles</Link>
      </div>
    )
  }

  return (
    <div className="container py-5 fade-in">
      <div className="row">
        <div className="col-lg-8">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/">Home</Link></li>
              <li className="breadcrumb-item"><Link to="/articles">Articles</Link></li>
              <li className="breadcrumb-item active">{article.title}</li>
            </ol>
          </nav>

          {article.image && (
            <img src={article.image} alt={article.title} className="img-fluid rounded mb-4 w-100" style={{ maxHeight: '400px', objectFit: 'cover' }} />
          )}

          <h1 className="mb-3">{article.title}</h1>

          <div className="d-flex flex-wrap gap-3 text-muted mb-4">
            <span><i className="bi bi-person me-1"></i>{article.author_name}</span>
            <span><i className="bi bi-calendar me-1"></i>{new Date(article.created_at).toLocaleDateString()}</span>
            {article.category_name && <span className="badge bg-primary">{article.category_name}</span>}
            <span><i className="bi bi-eye me-1"></i>{article.views} views</span>
          </div>

          <div className="article-content mb-4">
            {article.content.split('\n').map((paragraph, i) => (
              paragraph.trim() && <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2 mb-4">
            <LikeButton 
              contentId={article.id} 
              contentType="article" 
              initialLiked={false}
              initialCount={article.likes_count}
            />
            <ShareButton url={`/articles/${article.slug}`} title={article.title} />
          </div>

          <hr />

          <CommentSection contentId={article.id} contentType="article" />
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">About the Author</h5>
              <p className="card-text">{article.author_name}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ArticleDetail
