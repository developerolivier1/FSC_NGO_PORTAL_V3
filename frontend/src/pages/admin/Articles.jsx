import React, { useState, useEffect, useContext } from 'react'
import api from '../../services/api'
import { ToastContext } from '../../App'
import Sidebar from '../../components/Sidebar'
import Loading from '../../components/Loading'
import ConfirmDialog from '../../components/ConfirmDialog'

function AdminArticles() {
  const { showToast } = useContext(ToastContext)
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingArticle, setEditingArticle] = useState(null)
  const [formData, setFormData] = useState({ title: '', content: '', excerpt: '', category_id: '', status: 'draft' })
  const [imageFile, setImageFile] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingArticleId, setDeletingArticleId] = useState(null)

  useEffect(() => {
    fetchArticles()
    fetchCategories()
  }, [])

  const fetchArticles = async () => {
    try {
      const res = await api.get('/articles?limit=100')
      setArticles(res.data.data)
    } catch (error) {
      console.error('Failed to fetch articles')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories')
      setCategories(res.data.data)
    } catch (error) {
      console.error('Failed to fetch categories')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const formDataSend = new FormData()
    formDataSend.append('title', formData.title)
    formDataSend.append('content', formData.content)
    formDataSend.append('excerpt', formData.excerpt)
    formDataSend.append('category_id', formData.category_id)
    formDataSend.append('status', formData.status)
    if (imageFile) formDataSend.append('image', imageFile)

    try {
      if (editingArticle) {
        await api.put(`/articles/${editingArticle.id}`, formDataSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast('Article updated', 'success')
      } else {
        await api.post('/articles', formDataSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast('Article created', 'success')
      }
      setShowModal(false)
      setEditingArticle(null)
      setFormData({ title: '', content: '', excerpt: '', category_id: '', status: 'draft' })
      setImageFile(null)
      fetchArticles()
    } catch (error) {
      showToast('Operation failed', 'error')
    }
  }

  const handleEdit = (article) => {
    setEditingArticle(article)
    setFormData({ title: article.title, content: article.content, excerpt: article.excerpt || '', category_id: article.category_id || '', status: article.status })
    setShowModal(true)
  }

  const confirmDelete = (id) => {
    setDeletingArticleId(id)
    setShowDeleteModal(true)
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${deletingArticleId}`)
      showToast('Article deleted', 'success')
      fetchArticles()
    } catch (error) {
      showToast('Delete failed', 'error')
    } finally {
      setShowDeleteModal(false)
      setDeletingArticleId(null)
    }
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 bg-light admin-content">
        <div className="container-fluid">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2><i className="bi bi-file-text me-2"></i>Manage Articles</h2>
            <button className="btn btn-primary" onClick={() => { setEditingArticle(null); setFormData({ title: '', content: '', excerpt: '', category_id: '', status: 'draft' }); setImageFile(null); setShowModal(true); }}>
              <i className="bi bi-plus-circle me-2"></i>Add Article
            </button>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Author</th>
                      <th>Status</th>
                      <th>Views</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {articles.map(article => (
                      <tr key={article.id}>
                        <td>{article.title}</td>
                        <td>{article.category_name || '-'}</td>
                        <td>{article.author_name}</td>
                        <td><span className={`badge ${article.status === 'published' ? 'bg-success' : article.status === 'draft' ? 'bg-warning' : 'bg-secondary'}`}>{article.status}</span></td>
                        <td>{article.views}</td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(article)}><i className="bi bi-pencil"></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => confirmDelete(article.id)}><i className="bi bi-trash"></i></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingArticle ? 'Edit Article' : 'Add Article'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Title</label>
                    <input type="text" className="form-control" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Excerpt</label>
                    <textarea className="form-control" rows="2" value={formData.excerpt} onChange={(e) => setFormData({...formData, excerpt: e.target.value})}></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Content</label>
                    <textarea className="form-control" rows="10" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} required></textarea>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}>
                        <option value="">Select category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Image</label>
                    <input type="file" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} accept="image/*" />
                    {editingArticle?.image && <small className="text-muted">Current: {editingArticle.image}</small>}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editingArticle ? 'Update' : 'Create'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Article"
        message="Are you sure you want to delete this article? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default AdminArticles
