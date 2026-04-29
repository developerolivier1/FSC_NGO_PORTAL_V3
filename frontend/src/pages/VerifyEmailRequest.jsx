import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { ToastContext } from '../App'
import api from '../services/api'

function VerifyEmailRequest() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()
  const { showToast } = useContext(ToastContext)

  const validate = () => {
    const newErrors = {}
    if (!email) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email format'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      await api.post('/auth/resend-verification', { email })
      setSent(true)
      showToast('Verification email sent! Check your inbox.', 'success')
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send verification email', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="card shadow">
              <div className="card-body p-5 text-center">
                <i className="bi bi-envelope-check text-success fs-1"></i>
                <h4 className="mt-3">Check Your Email</h4>
                <p className="text-muted">We've sent a verification link to <strong>{email}</strong></p>
                <p className="text-muted small">Click the link in the email to verify your account.</p>
                <button className="btn btn-link" onClick={() => navigate('/login')}>
                  Back to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <i className="bi bi-envelope-at fs-1 text-primary"></i>
                <h4>Resend Verification Email</h4>
                <p className="text-muted">Enter your email to receive a new verification link</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Sending...
                    </>
                  ) : 'Send Verification Link'}
                </button>
              </form>

              <div className="text-center mt-3">
                <small>
                  Already verified? <a href="/login">Login here</a>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmailRequest