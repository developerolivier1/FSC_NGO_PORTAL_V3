import React, { useState, useEffect, useContext } from 'react'
import api from '../../services/api'
import { ToastContext } from '../../App'
import Sidebar from '../../components/Sidebar'
import Loading from '../../components/Loading'
import ConfirmDialog from '../../components/ConfirmDialog'

function AdminPrograms() {
  const { showToast } = useContext(ToastContext)
  const [programs, setPrograms] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProgram, setEditingProgram] = useState(null)
  const [formData, setFormData] = useState({ title: '', description: '', goal_amount: '', category_id: '', status: 'active' })
  const [imageFile, setImageFile] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingProgramId, setDeletingProgramId] = useState(null)

  useEffect(() => {
    fetchPrograms()
    fetchCategories()
  }, [])

  const fetchPrograms = async () => {
    try {
      const res = await api.get('/programs?limit=100')
      setPrograms(res.data.data)
    } catch (error) {
      console.error('Failed to fetch programs')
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
    formDataSend.append('description', formData.description)
    formDataSend.append('goal_amount', formData.goal_amount || 0)
    formDataSend.append('category_id', formData.category_id)
    formDataSend.append('status', formData.status)
    if (imageFile) formDataSend.append('image', imageFile)

    try {
      if (editingProgram) {
        await api.put(`/programs/${editingProgram.id}`, formDataSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast('Program updated', 'success')
      } else {
        await api.post('/programs', formDataSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast('Program created', 'success')
      }
      setShowModal(false)
      setEditingProgram(null)
      setFormData({ title: '', description: '', goal_amount: '', category_id: '', status: 'active' })
      setImageFile(null)
      fetchPrograms()
    } catch (error) {
      showToast('Operation failed', 'error')
    }
  }

  const handleEdit = (program) => {
    setEditingProgram(program)
    setFormData({ title: program.title, description: program.description, goal_amount: program.goal_amount, category_id: program.category_id || '', status: program.status })
    setShowModal(true)
  }

  const confirmDelete = (id) => {
    setDeletingProgramId(id)
    setShowDeleteModal(true)
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/programs/${deletingProgramId}`)
      showToast('Program deleted', 'success')
      fetchPrograms()
    } catch (error) {
      showToast('Delete failed', 'error')
    } finally {
      setShowDeleteModal(false)
      setDeletingProgramId(null)
    }
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 bg-light admin-content">
        <div className="container-fluid">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2><i className="bi bi-briefcase me-2"></i>Manage Programs</h2>
            <button className="btn btn-primary" onClick={() => { setEditingProgram(null); setFormData({ title: '', description: '', goal_amount: '', category_id: '', status: 'active' }); setImageFile(null); setShowModal(true); }}>
              <i className="bi bi-plus-circle me-2"></i>Add Program
            </button>
          </div>

          <div className="row">
            {programs.map(program => (
              <div key={program.id} className="col-md-6 mb-4">
                <div className="card h-100">
                  {program.image && <img src={program.image} className="card-img-top" alt={program.title} style={{ height: '150px', objectFit: 'cover' }} />}
                  <div className="card-body">
                    <h5 className="card-title">{program.title}</h5>
                    <p className="card-text text-muted">{program.description?.substring(0, 100)}...</p>
                    <div className="progress mb-2" style={{ height: '8px' }}>
                      <div className="progress-bar bg-success" style={{ width: `${program.goal_amount > 0 ? Math.min((program.raised_amount / program.goal_amount) * 100, 100) : 0}%` }}></div>
                    </div>
                    <small className="text-muted">${(program.raised_amount || 0).toLocaleString()} of ${(program.goal_amount || 0).toLocaleString()}</small>
                    <div className="mt-3">
                      <span className={`badge ${program.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{program.status}</span>
                      <button className="btn btn-sm btn-outline-primary ms-2" onClick={() => handleEdit(program)}><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger ms-2" onClick={() => confirmDelete(program.id)}><i className="bi bi-trash"></i></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingProgram ? 'Edit Program' : 'Add Program'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Title</label>
                    <input type="text" className="form-control" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea className="form-control" rows="4" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required></textarea>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Goal Amount ($)</label>
                      <input type="number" className="form-control" value={formData.goal_amount} onChange={(e) => setFormData({...formData, goal_amount: e.target.value})} />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="paused">Paused</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Image</label>
                    <input type="file" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} accept="image/*" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editingProgram ? 'Update' : 'Create'}</button>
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
        title="Delete Program"
        message="Are you sure you want to delete this program? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default AdminPrograms
