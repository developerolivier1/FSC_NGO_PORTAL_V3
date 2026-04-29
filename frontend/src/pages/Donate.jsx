import React, { useState, useEffect, useContext } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { AuthContext, ToastContext } from '../App'
import Loading from '../components/Loading'

function Donate() {
  const [searchParams] = useSearchParams()
  const { user } = useContext(AuthContext)
  const { showToast } = useContext(ToastContext)
  const navigate = useNavigate()
  
  const [programs, setPrograms] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState(null)
  const [checkingStatus, setCheckingStatus] = useState(false)
  
  const [formData, setFormData] = useState({
    amount: '',
    program_id: searchParams.get('program') || null,
    donor_name: user?.name || '',
    donor_email: user?.email || '',
    payment_method: 'mtn',
    phone_number: '',
    message: '',
    anonymous: false
  })

  // Preset amounts in FRW
  const presetAmounts = [500, 1000, 2500, 5000, 10000, 25000]

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const programsRes = await api.get('/programs?status=active')
      setPrograms(programsRes.data.data || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Format FRW currency
  const formatFRW = (amount) => {
    return new Intl.NumberFormat('en-RW', {
      style: 'currency',
      currency: 'RWF',
      minimumFractionDigits: 0
    }).format(amount)
  }

  // Validate Rwandan phone number
  const validatePhoneNumber = (phone, method) => {
    const cleaned = phone.replace(/\D/g, '')
    
    if (method === 'mtn') {
      return /^((078|079)\d{7})$/.test(cleaned) || cleaned.startsWith('25078') || cleaned.startsWith('25079')
    } else if (method === 'airtel') {
      return /^((073|072)\d{7})$/.test(cleaned) || cleaned.startsWith('25073') || cleaned.startsWith('25072')
    }
    return false
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const amount = parseFloat(formData.amount)
    
    if (!amount || amount < 100) {
      showToast('Minimum donation amount is 100 FRW', 'error')
      return
    }

    // Validate phone for mobile money
    if (!['stripe', 'paypal'].includes(formData.payment_method)) {
      if (!formData.phone_number) {
        showToast('Phone number is required for mobile money payment', 'error')
        return
      }
      
      if (!validatePhoneNumber(formData.phone_number, formData.payment_method)) {
        const correctFormat = formData.payment_method === 'mtn' ? '078/079' : '072/073'
        showToast(`Invalid phone number. Use ${correctFormat} format (10 digits)`, 'error')
        return
      }
    }

    setSubmitting(true)
    setPaymentStatus(null)
    
    try {
      if (formData.payment_method === 'mtn' || formData.payment_method === 'airtel') {
        // Mobile Money payment
        const res = await api.post('/donations/mobile-money', {
          amount: amount,
          program_id: formData.program_id || null,
          donor_name: formData.donor_name,
          donor_email: formData.donor_email,
          payment_method: formData.payment_method,
          phone_number: formData.phone_number,
          message: formData.message,
          anonymous: formData.anonymous
        })

        if (res.data.success) {
          showToast(res.data.message, 'info')
          
          // Start polling for payment status
          setPaymentStatus({
            transaction_id: res.data.data.transaction_id,
            status: 'pending'
          })
          
          // Poll for payment confirmation
          pollPaymentStatus(res.data.data.transaction_id)
        }
      } else {
        // Stripe payment (for international donors)
        showToast('Stripe payments currently unavailable. Please use MTN or Airtel.', 'warning')
        setSubmitting(false)
      }
    } catch (error) {
      console.error('Donation error:', error)
      showToast(error.response?.data?.message || 'Donation failed', 'error')
      setSubmitting(false)
    }
  }

  // Poll payment status every 3 seconds
  const pollPaymentStatus = async (transactionId) => {
    setCheckingStatus(true)
    let attempts = 0
    const maxAttempts = 20 // 60 seconds total
    
    const poll = async () => {
      try {
        const res = await api.get(`/donations/status/${transactionId}`)
        
        if (res.data.success) {
          const status = res.data.data.status
          setPaymentStatus(prev => ({ ...prev, status }))
          
          if (status === 'completed') {
            showToast('Payment successful! Thank you for your donation.', 'success')
            navigate('/dashboard')
            return
          } else if (status === 'failed') {
            showToast('Payment failed. Please try again.', 'error')
            setSubmitting(false)
            setPaymentStatus(null)
            return
          }
        }
        
        attempts++
        if (attempts < maxAttempts) {
          setTimeout(poll, 3000)
        } else {
          showToast('Payment is taking longer than expected. Please check your phone and try again.', 'warning')
          setSubmitting(false)
          setCheckingStatus(false)
        }
      } catch (error) {
        console.error('Status check error:', error)
        attempts++
        if (attempts < maxAttempts) {
          setTimeout(poll, 3000)
        }
      }
    }
    
    setTimeout(poll, 3000)
  }

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'mtn': return '📱'
      case 'airtel': return '📲'
      default: return '💳'
    }
  }

  if (loading) return <Loading />

  return (
    <div className="container py-5 fade-in">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <i className="bi bi-heart-fill text-danger fs-1"></i>
                <h2 className="mt-3">Make a Donation</h2>
                <p className="text-muted">Your generous contribution helps us create lasting impact in Rwanda</p>
              </div>

              {paymentStatus && (
                <div className={`alert ${paymentStatus.status === 'completed' ? 'alert-success' : paymentStatus.status === 'failed' ? 'alert-danger' : 'alert-info'}`} role="alert">
                  <div className="d-flex align-items-center">
                    {checkingStatus && (
                      <span className="spinner-border spinner-border-sm me-2"></span>
                    )}
                    <div>
                      <strong>
                        {paymentStatus.status === 'completed' ? 'Payment Successful!' : 
                         paymentStatus.status === 'failed' ? 'Payment Failed' : 
                         'Waiting for payment confirmation...'}
                      </strong>
                      <p className="mb-0 small">
                        {paymentStatus.status === 'pending' && 'Please check your phone and confirm the payment request.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Amount Selection */}
                <div className="mb-4">
                  <label className="form-label fw-bold">Select Amount (FRW)</label>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {presetAmounts.map(amount => (
                      <button
                        key={amount}
                        type="button"
                        className={`btn ${parseFloat(formData.amount) === amount ? 'btn-primary' : 'btn-outline-primary'}`}
                        onClick={() => setFormData({...formData, amount: amount.toString()})}
                      >
                        {formatFRW(amount)}
                      </button>
                    ))}
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-primary text-white">FRW</span>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Or enter custom amount"
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: e.target.value})}
                      min="100"
                    />
                  </div>
                  {formData.amount && parseFloat(formData.amount) < 100 && (
                    <small className="text-danger">Minimum donation is 100 FRW</small>
                  )}
                </div>

                {/* Program Selection */}
                <div className="mb-3">
                  <label className="form-label">Select Program (Optional)</label>
                  <select
                    className="form-select"
                    value={formData.program_id || ''}
                    onChange={(e) => setFormData({...formData, program_id: e.target.value || null})}
                  >
                    <option value="">General Fund</option>
                    {programs.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>

                {/* Payment Method Selection */}
                <div className="mb-4">
                  <label className="form-label fw-bold">Payment Method</label>
                  <div className="row g-3">
                    <div className="col-6">
                      <div className={`form-check card p-3 ${formData.payment_method === 'mtn' ? 'border-primary bg-light' : ''}`}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name="payment_method"
                          id="pm-mtn"
                          value="mtn"
                          checked={formData.payment_method === 'mtn'}
                          onChange={(e) => setFormData({...formData, payment_method: e.target.value, phone_number: ''})}
                        />
                        <label className="form-check-label w-100" htmlFor="pm-mtn">
                          <div className="text-center">
                            <span className="fs-4">📱</span>
                            <div className="fw-bold">MTN Mobile Money</div>
                            <small className="text-muted">078 / 079</small>
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className={`form-check card p-3 ${formData.payment_method === 'airtel' ? 'border-primary bg-light' : ''}`}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name="payment_method"
                          id="pm-airtel"
                          value="airtel"
                          checked={formData.payment_method === 'airtel'}
                          onChange={(e) => setFormData({...formData, payment_method: e.target.value, phone_number: ''})}
                        />
                        <label className="form-check-label w-100" htmlFor="pm-airtel">
                          <div className="text-center">
                            <span className="fs-4">📲</span>
                            <div className="fw-bold">Airtel Money</div>
                            <small className="text-muted">072 / 073</small>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Phone Number for Mobile Money */}
                {['mtn', 'airtel'].includes(formData.payment_method) && (
                  <div className="mb-3">
                    <label className="form-label fw-bold">
                      Phone Number <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        {formData.payment_method === 'mtn' ? '📱' : '📲'}
                      </span>
                      <input
                        type="tel"
                        className={`form-control ${formData.phone_number && !validatePhoneNumber(formData.phone_number, formData.payment_method) ? 'is-invalid' : ''}`}
                        placeholder={formData.payment_method === 'mtn' ? '0781234567' : '0721234567'}
                        value={formData.phone_number}
                        onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                        maxLength={10}
                        required
                      />
                    </div>
                    <small className="text-muted">
                      Enter your {formData.payment_method === 'mtn' ? 'MTN' : 'Airtel'} number (10 digits)
                    </small>
                  </div>
                )}

                {/* Name and Email */}
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Your Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.donor_name}
                      onChange={(e) => setFormData({...formData, donor_name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={formData.donor_email}
                      onChange={(e) => setFormData({...formData, donor_email: e.target.value})}
                      required
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="mb-3">
                  <label className="form-label">Message (Optional)</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Leave a message..."
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                  ></textarea>
                </div>

                {/* Anonymous */}
                <div className="form-check mb-4">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="anonymous"
                    checked={formData.anonymous}
                    onChange={(e) => setFormData({...formData, anonymous: e.target.checked})}
                  />
                  <label className="form-check-label" htmlFor="anonymous">
                    Make this donation anonymous
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn-success btn-lg w-100"
                  disabled={submitting || checkingStatus || !formData.amount || parseFloat(formData.amount) < 100}
                >
                  {submitting || checkingStatus ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-heart me-2"></i>
                      Donate {formData.amount ? formatFRW(formData.amount) : '0'}
                    </>
                  )}
                </button>

                <div className="text-center mt-4">
                  <small className="text-muted">
                    <i className="bi bi-shield-lock me-1"></i>
                    Secure payment via MTN/Airtel
                  </small>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Donate