import React, { useState, useContext, useEffect } from 'react'
import { ToastContext } from '../App'
import api from '../services/api'

function Contact() {
  const { showToast } = useContext(ToastContext)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('email')
  const [smsSettings, setSmsSettings] = useState({ smsEnabled: true, hasAdminPhone: false })
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [smsData, setSmsData] = useState({
    name: '',
    phone: '',
    message: ''
  })

  useEffect(() => {
    fetchSmsSettings()
  }, [])

  const fetchSmsSettings = async () => {
    try {
      const res = await api.get('/sms/settings')
      setSmsSettings(res.data.data)
    } catch (error) {
      console.error('Failed to fetch SMS settings')
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSmsChange = (e) => {
    setSmsData({ ...smsData, [e.target.name]: e.target.value })
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await api.post('/public/contact', formData)
      showToast('Email message sent successfully!', 'success')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } catch (error) {
      showToast('Failed to send email message', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSmsSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await api.post('/sms/send', {
        to: smsSettings.hasAdminPhone ? 'admin' : '+1234567890',
        name: smsData.name,
        subject: 'Contact Form SMS',
        message: `Contact from ${smsData.name}\nPhone: ${smsData.phone}\n\n${smsData.message}`
      })
      
      if (res.data.data?.mock) {
        showToast('SMS sent successfully (Mock Mode)!', 'success')
      } else {
        showToast('SMS sent successfully!', 'success')
      }
      setSmsData({ name: '', phone: '', message: '' })
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send SMS', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5 fade-in">
      <h1 className="mb-4 text-center"><i className="bi bi-headset me-2"></i>Contact Us</h1>
      <p className="text-muted text-center mb-5">Have questions or want to get involved? We'd love to hear from you!</p>

      <ul className="nav nav-tabs mb-4 justify-content-center">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'email' ? 'active' : ''}`}
            onClick={() => setActiveTab('email')}
          >
            <i className="bi bi-envelope me-2"></i>Email Us
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'sms' ? 'active' : ''}`}
            onClick={() => setActiveTab('sms')}
          >
            <i className="bi bi-chat-dots me-2"></i>Send SMS
          </button>
        </li>
      </ul>

      <div className="row">
        <div className="col-lg-5 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title mb-4"><i className="bi bi-info-circle me-2"></i>Contact Information</h5>
              
              <div className="mb-4">
                <h6><i className="bi bi-geo-alt text-danger me-2"></i>Address</h6>
                <p className="text-muted ms-4">123 NGO Street<br />City, Country 12345</p>
              </div>

              <div className="mb-4">
                <h6><i className="bi bi-envelope text-primary me-2"></i>Email</h6>
                <p className="text-muted ms-4">contact@fscngo.org</p>
              </div>

              <div className="mb-4">
                <h6><i className="bi bi-telephone text-success me-2"></i>Phone</h6>
                <p className="text-muted ms-4">+1 234 567 890</p>
              </div>

              <div className="mb-4">
                <h6><i className="bi bi-clock text-warning me-2"></i>Working Hours</h6>
                <p className="text-muted ms-4">Monday - Friday: 9:00 AM - 5:00 PM</p>
              </div>

              <div className="mt-4 p-3 bg-light rounded">
                <small className="text-muted">
                  <i className="bi bi-lightbulb me-2"></i>
                  <strong>Tip:</strong> You can contact us via email or SMS. Choose the method that works best for you!
                </small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          {activeTab === 'email' ? (
            <div className="card shadow">
              <div className="card-body p-4">
                <h4 className="mb-4"><i className="bi bi-envelope me-2 text-primary"></i>Send us an Email</h4>
                <form onSubmit={handleEmailSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Your Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Subject *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Message *</label>
                    <textarea
                      className="form-control"
                      rows="5"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      placeholder="How can we help you?"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm me-2"></span>
                    ) : (
                      <i className="bi bi-send me-2"></i>
                    )}
                    Send Email
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="card shadow">
              <div className="card-body p-4">
                <h4 className="mb-4"><i className="bi bi-chat-dots me-2 text-success"></i>Send us an SMS</h4>
                
                {!smsSettings.hasAdminPhone && (
                  <div className="alert alert-warning mb-3">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    SMS notifications are in demo mode. Admin phone not configured.
                  </div>
                )}

                <form onSubmit={handleSmsSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Your Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      value={smsData.name}
                      onChange={handleSmsChange}
                      required
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Your Phone Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="phone"
                      value={smsData.phone}
                      onChange={handleSmsChange}
                      required
                      placeholder="+1234567890"
                    />
                    <small className="text-muted">So we can reply to you</small>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Message *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      name="message"
                      value={smsData.message}
                      onChange={handleSmsChange}
                      required
                      maxLength={160}
                      placeholder="Type your message here (max 160 characters)..."
                    ></textarea>
                    <small className="text-muted">{smsData.message.length}/160 characters</small>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm me-2"></span>
                    ) : (
                      <i className="bi bi-chat-dots me-2"></i>
                    )}
                    Send SMS
                  </button>
                </form>

                <div className="mt-3 p-3 bg-light rounded">
                  <small className="text-muted">
                    <i className="bi bi-info-circle me-2"></i>
                    SMS is great for quick questions or when you don't have internet access.
                    For detailed inquiries, please use email.
                  </small>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Contact
