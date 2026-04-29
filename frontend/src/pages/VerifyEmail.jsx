import React, { useState, useEffect, useContext } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ToastContext } from '../App'
import api from '../services/api'

function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { showToast } = useContext(ToastContext)
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setLoading(false)
      setResult({ success: false, message: 'Invalid verification link' })
      return
    }

    const verifyEmail = async () => {
      try {
        const res = await api.post('/auth/verify-email', { token })
        setResult(res.data)
        if (res.data.success) {
          showToast('Email verified successfully! Please login.', 'success')
          setTimeout(() => navigate('/login'), 2000)
        }
      } catch (error) {
        setResult(error.response?.data || { success: false, message: 'Verification failed' })
      } finally {
        setLoading(false)
      }
    }

    verifyEmail()
  }, [searchParams, navigate, showToast])

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Verifying your email...</p>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body p-5 text-center">
              {result?.success ? (
                <>
                  <i className="bi bi-check-circle text-success fs-1"></i>
                  <h4 className="mt-3">Email Verified!</h4>
                  <p className="text-muted">{result.message}</p>
                  <p className="text-muted">Redirecting to login...</p>
                </>
              ) : (
                <>
                  <i className="bi bi-exclamation-circle text-danger fs-1"></i>
                  <h4 className="mt-3">Verification Failed</h4>
                  <p className="text-muted">{result?.message || 'Invalid or expired token'}</p>
                  <button className="btn btn-primary" onClick={() => navigate('/login')}>
                    Go to Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail