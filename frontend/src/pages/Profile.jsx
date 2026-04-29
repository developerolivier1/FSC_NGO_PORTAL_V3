import React, { useState, useContext, useEffect } from 'react'
import { AuthContext, ToastContext } from '../App'
import api from '../services/api'
import Sidebar from '../components/Sidebar'
import AvatarUpload from '../components/AvatarUpload'

function Profile() {
  const { user, setUser, logout } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    bio: ''
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [show2FASetup, setShow2FASetup] = useState(false)
  const [twoFactorCode, setTwoFactorCode] = useState('')
  const [qrCode, setQrCode] = useState(null)
  const [secret, setSecret] = useState(null)
  const [passwordStrength, setPasswordStrength] = useState({ isValid: false, errors: [] })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/me?_=' + Date.now())
      const userData = res.data.data
      setFormData({
        name: userData.name || '',
        phone: userData.phone || '',
        address: userData.address || '',
        bio: userData.bio || ''
      })
    } catch (error) {
      console.error('Failed to fetch profile')
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await api.put('/auth/profile', formData)
      setUser(res.data.data)
      showToast('Profile updated successfully', 'success')
    } catch (error) {
      showToast('Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast('Passwords do not match', 'error')
      return
    }

    if (!passwordStrength.isValid) {
      showToast('Password does not meet requirements', 'error')
      return
    }

    setLoading(true)

    try {
      await api.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      showToast('Password changed successfully. Please login again.', 'success')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => logout(), 2000)
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to change password', 'error')
    } finally {
      setLoading(false)
    }
  }

  const checkPasswordStrength = async (password) => {
    try {
      const res = await api.post('/auth/check-password-strength', { password })
      setPasswordStrength(res.data.data)
    } catch {
      setPasswordStrength({ isValid: password.length >= 8, errors: [] })
    }
  }

  const handleNewPasswordChange = (e) => {
    const value = e.target.value
    setPasswordData({ ...passwordData, newPassword: value })
    checkPasswordStrength(value)
  }

  const handleSetup2FA = async () => {
    setLoading(true)
    try {
      const res = await api.post('/auth/setup-2fa')
      setQrCode(res.data.data.qrCodeUrl)
      setSecret(res.data.data.secret)
      setShow2FASetup(true)
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to setup 2FA', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleEnable2FA = async () => {
    setLoading(true)
    try {
      await api.post('/auth/enable-2fa', { code: twoFactorCode })
      showToast('2FA enabled successfully!', 'success')
      setShow2FASetup(false)
      setTwoFactorCode('')
      fetchProfile()
    } catch (error) {
      showToast(error.response?.data?.message || 'Invalid code', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDisable2FA = async () => {
    if (!passwordData.currentPassword) {
      showToast('Please enter your password to disable 2FA', 'warning')
      return
    }

    setLoading(true)
    try {
      await api.post('/auth/disable-2fa', { password: passwordData.currentPassword })
      showToast('2FA disabled successfully', 'success')
      fetchProfile()
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to disable 2FA', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 admin-content">
        <div className="container-fluid">
          <h2 className="mb-4"><i className="bi bi-person me-2"></i>My Profile</h2>

          <div className="row">
            <div className="col-lg-8">
              <div className="card mb-4">
                <div className="card-body">
                  <h5 className="card-title">Profile Information</h5>
                  <form onSubmit={handleProfileUpdate}>
                    <div className="mb-3">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={user?.email}
                        disabled
                      />
                      <small className="text-muted">Email cannot be changed</small>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Address</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                      ></textarea>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Bio</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={formData.bio}
                        onChange={(e) => setFormData({...formData, bio: e.target.value})}
                      ></textarea>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-check2 me-2"></i>}
                      Save Changes
                    </button>
                  </form>
                </div>
              </div>

              <div className="card mb-4">
                <div className="card-body">
                  <h5 className="card-title">Change Password</h5>
                  <form onSubmit={handlePasswordChange}>
                    <div className="mb-3">
                      <label className="form-label">Current Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">New Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={passwordData.newPassword}
                        onChange={handleNewPasswordChange}
                        required
                        minLength={8}
                      />
                      {passwordData.newPassword && (
                        <div className="mt-1">
                          <small className={passwordStrength.isValid ? 'text-success' : 'text-danger'}>
                            {passwordStrength.isValid ? '✓ Password meets requirements' : `✗ Missing: ${passwordStrength.errors?.join(', ')}`}
                          </small>
                        </div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Confirm New Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading || !passwordStrength.isValid}>
                      {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-lock me-2"></i>}
                      Change Password
                    </button>
                  </form>
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">
                    <i className="bi bi-shield-lock me-2"></i>
                    Two-Factor Authentication
                  </h5>
                  <p className="text-muted">
                    Add an extra layer of security to your account by requiring a verification code in addition to your password.
                  </p>
                  
                  {user?.twofactor_enabled ? (
                    <div className="alert alert-success">
                      <i className="bi bi-check-circle me-2"></i>
                      2FA is enabled on your account
                      <button 
                        className="btn btn-danger btn-sm ms-3"
                        onClick={handleDisable2FA}
                        disabled={loading}
                      >
                        Disable 2FA
                      </button>
                    </div>
                  ) : show2FASetup ? (
                    <div className="text-center">
                      <p>Scan this QR code with your authenticator app:</p>
                      <img src={qrCode} alt="2FA QR Code" className="mb-3" style={{ maxWidth: '200px' }} />
                      <p className="text-muted">Or enter this code manually: <code>{secret}</code></p>
                      <div className="mb-3">
                        <input
                          type="text"
                          className="form-control text-center"
                          placeholder="Enter 6-digit code"
                          value={twoFactorCode}
                          onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          maxLength={6}
                        />
                      </div>
                      <button 
                        className="btn btn-success me-2"
                        onClick={handleEnable2FA}
                        disabled={loading || twoFactorCode.length !== 6}
                      >
                        Enable 2FA
                      </button>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => setShow2FASetup(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button 
                      className="btn btn-outline-primary"
                      onClick={handleSetup2FA}
                      disabled={loading}
                    >
                      <i className="bi bi-shield-plus me-2"></i>
                      Setup 2FA
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card">
                <div className="card-body text-center">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="rounded-circle mb-3" style={{ width: '120px', height: '120px', objectFit: 'cover' }} />
                  ) : (
                    <i className="bi bi-person-circle fs-1 text-primary"></i>
                  )}
                  <h4 className="mt-3">{user?.name}</h4>
                  <p className="text-muted">{user?.email}</p>
                  <span className="badge bg-primary mb-3">{user?.role}</span>
                  {user?.is_verified && (
                    <span className="badge bg-success ms-2">
                      <i className="bi bi-check-circle me-1"></i>Verified
                    </span>
                  )}
                  <div className="mt-3">
                    <AvatarUpload />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile