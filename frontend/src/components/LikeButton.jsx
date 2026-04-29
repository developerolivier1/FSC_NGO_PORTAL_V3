import React, { useState } from 'react'
import { useContext } from 'react'
import { AuthContext, ToastContext } from '../App'
import api from '../services/api'

function LikeButton({ contentId, contentType, initialLiked, initialCount }) {
  const { user } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)

  const handleLike = async () => {
    if (!user) {
      showToast('Please login to like', 'info')
      return
    }

    if (loading) return
    setLoading(true)

    try {
      const res = await api.post('/comments/like', { content_id: contentId, content_type: contentType })
      setLiked(res.data.liked)
      setCount(res.data.count)
    } catch (error) {
      showToast('Failed to like', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button 
      className={`btn btn-outline-secondary btn-sm me-2 like-btn ${liked ? 'liked text-danger' : ''}`}
      onClick={handleLike}
      disabled={loading}
    >
      <i className={`bi bi-hand-thumbs-up${liked ? '-fill' : ''} me-1`}></i>
      {count}
    </button>
  )
}

export default LikeButton
