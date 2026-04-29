import React, { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext, ToastContext } from '../App'
import api from '../services/api'

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [passwordStrength, setPasswordStrength] = useState({ isValid: false, errors: [] })
  const { login } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const navigate = useNavigate()

  const checkPasswordStrength = async (password) => {
    try {
      const res = await api.post('/auth/check-password-strength', { password })
      setPasswordStrength(res.data.data)
    } catch (error) {
      const validation = validatePasswordLocal(password)
      setPasswordStrength(validation)
    }
  }

  const validatePasswordLocal = (password) => {
    const errors = []
    if (password.length < 8) errors.push('At least 8 characters')
    if (!/[A-Z]/.test(password)) errors.push('One uppercase letter')
    if (!/[a-z]/.test(password)) errors.push('One lowercase letter')
    if (!/[0-9]/.test(password)) errors.push('One number')
    if (!/[!@#$%^&*]/.test(password)) errors.push('One special character (!@#$%^&*)')
    return { isValid: errors.length === 0, errors }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    if (name === 'password') {
      checkPasswordStrength(value)
    }

    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format'
    if (!formData.password) newErrors.password = 'Password is required'
    else if (!passwordStrength.isValid) newErrors.password = 'Password does not meet requirements'
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)

    try {
      const res = await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        address: formData.address
      })

      if (res.data.success) {
        if (res.data.data.requires_verification) {
          showToast('Registration successful! Please check your email to verify your account.', 'success')
          navigate('/login')
        } else {
          login(res.data.data.user, res.data.data.token)
          navigate('/dashboard')
        }
      }
    } catch (error) {
      const data = error.response?.data
      if (data?.errors) {
        setErrors(data.errors)
      } else {
        showToast(data?.message || 'Registration failed', 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  const getStrengthColor = () => {
    if (passwordStrength.errors?.length === 0 && formData.password.length > 0) return 'success'
    if (formData.password.length >= 8) return 'warning'
    return 'danger'
  }

  const getStrengthPercent = () => {
    if (!formData.password) return 0
    let percent = 0
    if (formData.password.length >= 8) percent += 20
    if (/[A-Z]/.test(formData.password)) percent += 20
    if (/[a-z]/.test(formData.password)) percent += 20
    if (/[0-9]/.test(formData.password)) percent += 20
    if (/[!@#$%^&*]/.test(formData.password)) percent += 20
    return percent
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <i className="bi bi-person-plus fs-1 text-primary"></i>
                <h3 className="mt-2">Create Account</h3>
                <p className="text-muted">Join FSC NGO Portal</p>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label">Phone (optional)</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Address (optional)</label>
                  <input
                    type="text"
                    name="address"
                    className="form-control"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    name="password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                  {formData.password && (
                    <div className="mt-2">
                      <div className="progress" style={{ height: '5px' }}>
                        <div 
                          className={`progress-bar bg-${getStrengthColor()}`}
                          role="progressbar"
                          style={{ width: `${getStrengthPercent()}%` }}
                        ></div>
                      </div>
                      <small className="text-muted">
                        Password strength: {getStrengthPercent()}%
                      </small>
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  {errors.confirmPassword && (
                    <div className="invalid-feedback">{errors.confirmPassword}</div>
                  )}
                </div>

                <div className="mb-3">
                  <small className="text-muted">
                    <strong>Password requirements:</strong>
                    <ul className="mb-0 ps-3">
                      {['At least 8 characters', 'One uppercase letter', 'One lowercase letter', 'One number', 'One special character'].map((req, i) => (
                        <li key={i} className={passwordStrength.errors?.includes(req.replace('One ', '')) || (!passwordStrength.errors && formData.password) ? 'text-success' : 'text-muted'}>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </small>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary w-100" 
                  disabled={loading || !passwordStrength.isValid}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    <i className="bi bi-person-plus me-2"></i>
                  )}
                  Register
                </button>
              </form>
              <div className="text-center mt-4">
                <p className="text-muted">
                  Already have an account? <Link to="/login">Login</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register