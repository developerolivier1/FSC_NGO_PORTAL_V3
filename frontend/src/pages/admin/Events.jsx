import React, { useState, useEffect, useContext } from 'react'
import api from '../../services/api'
import { ToastContext } from '../../App'
import Sidebar from '../../components/Sidebar'
import Loading from '../../components/Loading'
import ConfirmDialog from '../../components/ConfirmDialog'

function AdminEvents() {
  const { showToast } = useContext(ToastContext)
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formData, setFormData] = useState({ title: '', description: '', date: '', location: '', max_participants: '', category_id: '', status: 'upcoming' })
  const [imageFile, setImageFile] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingEventId, setDeletingEventId] = useState(null)

  useEffect(() => {
    fetchEvents()
    fetchCategories()
  }, [])

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events?limit=100')
      setEvents(res.data.data)
    } catch (error) {
      console.error('Failed to fetch events')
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
    formDataSend.append('date', formData.date)
    formDataSend.append('location', formData.location)
    formDataSend.append('max_participants', formData.max_participants || null)
    formDataSend.append('category_id', formData.category_id)
    formDataSend.append('status', formData.status)
    if (imageFile) formDataSend.append('image', imageFile)

    try {
      if (editingEvent) {
        await api.put(`/events/${editingEvent.id}`, formDataSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast('Event updated', 'success')
      } else {
        await api.post('/events', formDataSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast('Event created', 'success')
      }
      setShowModal(false)
      setEditingEvent(null)
      setFormData({ title: '', description: '', date: '', location: '', max_participants: '', category_id: '', status: 'upcoming' })
      setImageFile(null)
      fetchEvents()
    } catch (error) {
      showToast('Operation failed', 'error')
    }
  }

  const handleEdit = (event) => {
    setEditingEvent(event)
    setFormData({ title: event.title, description: event.description, date: event.date, location: event.location, max_participants: event.max_participants || '', category_id: event.category_id || '', status: event.status })
    setShowModal(true)
  }

  const confirmDelete = (id) => {
    setDeletingEventId(id)
    setShowDeleteModal(true)
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/events/${deletingEventId}`)
      showToast('Event deleted', 'success')
      fetchEvents()
    } catch (error) {
      showToast('Delete failed', 'error')
    } finally {
      setShowDeleteModal(false)
      setDeletingEventId(null)
    }
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 bg-light admin-content">
        <div className="container-fluid">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2><i className="bi bi-calendar-event me-2"></i>Manage Events</h2>
            <button className="btn btn-primary" onClick={() => { setEditingEvent(null); setFormData({ title: '', description: '', date: '', location: '', max_participants: '', category_id: '', status: 'upcoming' }); setImageFile(null); setShowModal(true); }}>
              <i className="bi bi-plus-circle me-2"></i>Add Event
            </button>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th>Participants</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map(event => (
                      <tr key={event.id}>
                        <td>{event.title}</td>
                        <td>{new Date(event.date).toLocaleDateString()}</td>
                        <td>{event.location}</td>
                        <td>{event.current_participants || 0}/{event.max_participants || '∞'}</td>
                        <td><span className={`badge ${event.status === 'upcoming' ? 'bg-primary' : event.status === 'completed' ? 'bg-success' : 'bg-secondary'}`}>{event.status}</span></td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(event)}><i className="bi bi-pencil"></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => confirmDelete(event.id)}><i className="bi bi-trash"></i></button>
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
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingEvent ? 'Edit Event' : 'Add Event'}</h5>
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
                    <textarea className="form-control" rows="3" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required></textarea>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Date & Time</label>
                      <input type="datetime-local" className="form-control" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} required />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Location</label>
                      <input type="text" className="form-control" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} required />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Max Participants</label>
                      <input type="number" className="form-control" value={formData.max_participants} onChange={(e) => setFormData({...formData, max_participants: e.target.value})} />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                        <option value="upcoming">Upcoming</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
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
                  <button type="submit" className="btn btn-primary">{editingEvent ? 'Update' : 'Create'}</button>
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
        title="Delete Event"
        message="Are you sure you want to delete this event? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default AdminEvents
