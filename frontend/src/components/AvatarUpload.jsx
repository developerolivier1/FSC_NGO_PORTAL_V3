import React, { useState, useContext, useRef } from 'react'
import { AuthContext, ToastContext } from '../App'
import api from '../services/api'

function AvatarUpload({ onAvatarUpdate }) {
  const { setUser } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file', 'error')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast('Image size must be less than 2MB', 'error')
      return
    }

    const formData = new FormData()
    formData.append('avatar', file)

    setUploading(true)

    try {
      const res = await api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      const newAvatar = res.data.data.avatar
      const fullAvatarUrl = newAvatar.startsWith('http') ? newAvatar : window.location.origin + newAvatar
      
      if (setUser) {
        setUser(prev => ({ ...prev, avatar: fullAvatarUrl }))
      }

      // Update localStorage for persistence
      try {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
        localStorage.setItem('user', JSON.stringify({ ...storedUser, avatar: fullAvatarUrl }))
      } catch (e) {}
      
      if (onAvatarUpdate) {
        onAvatarUpdate(fullAvatarUrl)
      }
      
      showToast('Avatar updated successfully', 'success')
      
      // Force refresh user data from server
      api.get('/auth/me').then(res => {
        setUser(res.data.data)
        localStorage.setItem('user', JSON.stringify(res.data.data))
      }).catch(() => {})
    } catch (error) {
      showToast('Failed to upload avatar', 'error')
    } finally {
      setUploading(false)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="text-center">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />
      <button
        type="button"
        className="btn btn-outline-primary btn-sm"
        onClick={triggerFileInput}
        disabled={uploading}
      >
        {uploading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2"></span>
            Uploading...
          </>
        ) : (
          <>
            <i className="bi bi-camera me-2"></i>
            Change Avatar
          </>
        )}
      </button>
    </div>
  )
}

export default AvatarUpload
