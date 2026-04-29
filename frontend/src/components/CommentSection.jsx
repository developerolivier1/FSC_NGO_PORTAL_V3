import React, { useState, useContext } from 'react'
import { AuthContext, ToastContext } from '../App'
import api from '../services/api'

function CommentSection({ contentId, contentType }) {
  const { user } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)

  React.useEffect(() => {
    fetchComments()
  }, [contentId, contentType])

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/content/${contentId}/${contentType}`)
      setComments(res.data.data)
    } catch (error) {
      console.error('Failed to fetch comments')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      showToast('Please login to comment', 'info')
      return
    }
    if (!newComment.trim()) return

    try {
      const res = await api.post('/comments', {
        content_id: contentId,
        content_type: contentType,
        comment: newComment
      })
      setComments([res.data.data, ...comments])
      setNewComment('')
      showToast('Comment added!', 'success')
    } catch (error) {
      showToast('Failed to add comment', 'error')
    }
  }

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`)
      setComments(comments.filter(c => c.id !== commentId))
      showToast('Comment deleted', 'success')
    } catch (error) {
      showToast('Failed to delete comment', 'error')
    }
  }

  return (
    <div className="mt-4">
      <h5><i className="bi bi-chat-left-text me-2"></i>Comments ({comments.length})</h5>
      
      {user && (
        <form onSubmit={handleSubmit} className="mb-4">
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Post</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center">
          <div className="spinner-border spinner-border-sm" role="status"></div>
        </div>
      ) : comments.length === 0 ? (
        <p className="text-muted">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="list-group">
          {comments.map(comment => (
            <div key={comment.id} className="list-group-item">
              <div className="d-flex justify-content-between align-items-start">
                <div className="d-flex">
                  <div className="me-3">
                    <i className="bi bi-person-circle fs-4 text-muted"></i>
                  </div>
                  <div>
                    <h6 className="mb-1">{comment.user_name}</h6>
                    <p className="mb-1">{comment.comment}</p>
                    <small className="text-muted">{new Date(comment.created_at).toLocaleDateString()}</small>
                  </div>
                </div>
                {user && (user.id === comment.user_id || user.role === 'admin') && (
                  <button 
                    className="btn btn-link text-danger btn-sm"
                    onClick={() => handleDelete(comment.id)}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                )}
              </div>
              {comment.replies && comment.replies.length > 0 && (
                <div className="ms-5 mt-3">
                  {comment.replies.map(reply => (
                    <div key={reply.id} className="border-start ps-3 mb-2">
                      <h6 className="mb-1">{reply.user_name}</h6>
                      <p className="mb-1">{reply.comment}</p>
                      <small className="text-muted">{new Date(reply.created_at).toLocaleDateString()}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CommentSection
