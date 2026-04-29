import React, { useState, useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext, ToastContext } from '../App'
import api from '../services/api'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [twoFactorCode, setTwoFactorCode] = useState('')
  const [show2FA, setShow2FA] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { login } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const navigate = useNavigate()

  useEffect(() => {
    const savedEmail = localStorage.getItem('savedEmail')
    const savedToken = localStorage.getItem('rememberMeToken')
    if (savedEmail && savedToken) {
      setEmail(savedEmail)
      handleRememberMe(savedToken)
    }
  }, [])

  const handleRememberMe = async (token) => {
    try {
      const res = await api.post('/auth/remember-me', { token })
      login(res.data.data.user, res.data.data.token)
      navigate('/dashboard')
    } catch (error) {
      localStorage.removeItem('savedEmail')
      localStorage.removeItem('rememberMeToken')
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!email) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email format'
    if (!password) newErrors.password = 'Password is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    
    setLoading(true)
    setErrors({})

    try {
      const payload = { email, password, rememberMe }
      if (show2FA && twoFactorCode) {
        payload.twoFactorCode = twoFactorCode
      }

      const res = await api.post('/auth/login', payload)
      
      if (res.data.requires_2fa) {
        setShow2FA(true)
        setLoading(false)
        return
      }

      if (res.data.success) {
        if (rememberMe && res.data.data.remember_me_token) {
          localStorage.setItem('savedEmail', email)
          localStorage.setItem('rememberMeToken', res.data.data.remember_me_token)
        }
        
        login(res.data.data.user, res.data.data.token)
        showToast('Login successful!', 'success')
        navigate('/dashboard')
      }
    } catch (error) {
      const data = error.response?.data
      if (data?.requires_verification) {
        showToast(data.message, 'warning')
        navigate('/verify-email-request')
      } else if (data?.remaining_attempts) {
        setErrors({ password: data.message, remaining_attempts: data.remaining_attempts })
      } else {
        showToast(data?.message || 'Login failed', 'error')
      }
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
                <i className="bi bi-person-circle fs-1 text-primary"></i>
                <h3 className="mt-2">Welcome Back</h3>
                <p className="text-muted">Login to your account</p>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  {errors.password && (
                    <div className="invalid-feedback">
                      {errors.password}
                      {errors.remaining_attempts && (
                        <span className="d-block text-warning small">
                          {errors.remaining_attempts} attempts remaining
                        </span>
                      )}
                    </div>
                  )}
                </div>
                
                {show2FA && (
                  <div className="mb-3">
                    <label className="form-label">2FA Code</label>
                    <input
                      type="text"
                      className="form-control"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      placeholder="Enter 6-digit code"
                      required
                    />
                    <small className="text-muted">
                      Enter the code from your authenticator app
                    </small>
                  </div>
                )}

                <div className="mb-3 form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="rememberMe">
                    Remember me
                  </label>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary w-100" 
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                  )}
                  Login
                </button>
              </form>
              <div className="text-center mt-4">
                <Link to="/forgot-password" className="text-muted">Forgot Password?</Link>
                <p className="text-muted mt-2">
                  Don't have an account? <Link to="/register">Register</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login