import React, { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { ToastContext } from '../App'
import api from '../services/api'

function ForgotPassword() {
  const { showToast } = useContext(ToastContext)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await api.post('/password-reset/request', { email })
      setSent(true)
      showToast('Password reset link sent to your email', 'success')
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send reset link', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <i className="bi bi-key fs-1 text-primary"></i>
                <h3 className="mt-2">Reset Password</h3>
                <p className="text-muted">Enter your email to receive a reset link</p>
              </div>

              {sent ? (
                <div className="text-center">
                  <div className="alert alert-success">
                    <i className="bi bi-check-circle me-2"></i>
                    Check your email for the reset link
                  </div>
                  <Link to="/login" className="btn btn-primary mt-3">
                    Back to Login
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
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
                    Send Reset Link
                  </button>
                </form>
              )}

              <div className="text-center mt-4">
                <p className="text-muted">
                  Remember your password? <Link to="/login">Login</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
