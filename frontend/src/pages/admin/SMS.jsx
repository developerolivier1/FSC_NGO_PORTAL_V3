import React, { useState, useEffect, useContext } from 'react'
import api from '../../services/api'
import { ToastContext } from '../../App'
import Sidebar from '../../components/Sidebar'
import Loading from '../../components/Loading'
import ConfirmDialog from '../../components/ConfirmDialog'

function AdminSMS() {
  const { showToast } = useContext(ToastContext)
  const [loading, setLoading] = useState(true)
  const [smsLogs, setSmsLogs] = useState([])
  const [sending, setSending] = useState(false)
  const [users, setUsers] = useState([])
  const [showSendModal, setShowSendModal] = useState(false)
  const [formData, setFormData] = useState({ to_number: '', message: '', user_id: '' })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingLogId, setDeletingLogId] = useState(null)

  useEffect(() => {
    fetchSmsLogs()
    fetchUsers()
  }, [])

  const fetchSmsLogs = async () => {
    try {
      const res = await api.get('/sms')
      setSmsLogs(res.data.data || [])
    } catch (error) {
      console.error('Failed to fetch SMS logs')
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users')
      setUsers(res.data.data || [])
    } catch (error) {
      console.error('Failed to fetch users')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await api.post('/sms/send', {
        to_number: formData.user_id ? users.find(u => u.id === parseInt(formData.user_id))?.phone : formData.to_number,
        message: formData.message,
        user_id: formData.user_id || null
      })
      showToast('SMS sent successfully', 'success')
      setShowSendModal(false)
      setFormData({ to_number: '', message: '', user_id: '' })
      fetchSmsLogs()
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send SMS', 'error')
    } finally {
      setSending(false)
    }
  }

  const handleUserSelect = (userId) => {
    const user = users.find(u => u.id === parseInt(userId))
    if (user) {
      setFormData({ ...formData, user_id: userId, to_number: user.phone || '' })
    }
  }

  const confirmDelete = (id) => {
    setDeletingLogId(id)
    setShowDeleteModal(true)
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/sms/${deletingLogId}`)
      showToast('SMS log deleted', 'success')
      fetchSmsLogs()
    } catch (error) {
      showToast('Delete failed', 'error')
    } finally {
      setShowDeleteModal(false)
      setDeletingLogId(null)
    }
  }

  const getStatusBadge = (status) => {
    const statusClass = {
      sent: 'bg-success',
      delivered: 'bg-info',
      failed: 'bg-danger',
      pending: 'bg-warning'
    }
    return <span className={`badge ${statusClass[status] || 'bg-secondary'}`}>{status}</span>
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 bg-light admin-content">
        <div className="container-fluid">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2><i className="bi bi-chat-dots me-2"></i>SMS & Chat Center</h2>
            <button className="btn btn-success" onClick={() => setShowSendModal(true)}>
              <i className="bi bi-send me-2"></i>Send SMS / Start Chat
            </button>
          </div>

          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card text-center">
                <div className="card-body">
                  <h3 className="text-success">{smsLogs.filter(s => s.status === 'sent' || s.status === 'delivered').length}</h3>
                  <p className="mb-0 text-muted">SMS Sent</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center">
                <div className="card-body">
                  <h3 className="text-warning">{smsLogs.filter(s => s.status === 'pending').length}</h3>
                  <p className="mb-0 text-muted">Pending</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center">
                <div className="card-body">
                  <h3 className="text-danger">{smsLogs.filter(s => s.status === 'failed').length}</h3>
                  <p className="mb-0 text-muted">Failed</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center">
                <div className="card-body">
                  <h3>{users.length}</h3>
                  <p className="mb-0 text-muted">Total Users</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="mb-0"><i className="bi bi-list-ul me-2"></i>SMS History</h5>
            </div>
            <div className="card-body">
              {smsLogs.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-chat-dots fs-1 d-block mb-2"></i>
                  <p>No SMS history yet</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>To</th>
                        <th>Message</th>
                        <th>Status</th>
                        <th>Provider</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {smsLogs.map(log => (
                        <tr key={log.id}>
                          <td>
                            <strong>{log.to_number}</strong>
                            {log.to_name && <span className="text-muted ms-1">({log.to_name})</span>}
                          </td>
                          <td className="text-truncate" style={{ maxWidth: '200px' }}>{log.message}</td>
                          <td>{getStatusBadge(log.status)}</td>
                          <td>{log.provider || '-'}</td>
                          <td>{new Date(log.created_at).toLocaleString()}</td>
                          <td>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => confirmDelete(log.id)}>
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showSendModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title"><i className="bi bi-send me-2"></i>Send SMS / Start Chat</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowSendModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Select User (for Chat)</label>
                    <select 
                      className="form-select" 
                      value={formData.user_id} 
                      onChange={(e) => handleUserSelect(e.target.value)}
                    >
                      <option value="">-- Select a user --</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email}) {u.phone ? `- ${u.phone}` : ''}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted">Selecting a user will start a chat conversation with them</small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Or Enter Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="+1234567890"
                      value={formData.to_number}
                      onChange={(e) => setFormData({...formData, to_number: e.target.value, user_id: ''})}
                      disabled={!!formData.user_id}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Message</label>
                    <textarea 
                      className="form-control" 
                      rows="4" 
                      placeholder="Type your message..."
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowSendModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={sending}>
                    {sending ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-2"></i>Send SMS
                      </>
                    )}
                  </button>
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
        title="Delete SMS Log"
        message="Are you sure you want to delete this SMS log?"
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default AdminSMS