import React, { useState, useContext, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { ToastContext } from '../App'
import api from '../services/api'

function ResetPassword() {
  const [searchParams] = useSearchParams()
  const { showToast } = useContext(ToastContext)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      showToast('Invalid reset link', 'error')
      navigate('/login')
    }
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error')
      return
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error')
      return
    }

    setLoading(true)

    try {
      await api.post('/password-reset/reset', { token, newPassword: password })
      showToast('Password reset successful!', 'success')
      navigate('/login')
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to reset password', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!token) return null

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <i className="bi bi-lock fs-1 text-primary"></i>
                <h3 className="mt-2">Set New Password</h3>
                <p className="text-muted">Enter your new password below</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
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
                    <i className="bi bi-check2 me-2"></i>
                  )}
                  Reset Password
                </button>
              </form>

              <div className="text-center mt-4">
                <Link to="/login">Back to Login</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
