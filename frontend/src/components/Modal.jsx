import React, { useEffect, useRef, useState } from 'react'

function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'md',
  onSubmit,
  submitText = 'Save',
  submitDisabled = false,
  showFooter = true,
  isLoading = false
}) {
  const modalRef = useRef(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(isOpen)
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSubmit) onSubmit()
  }

  const sizeClass = {
    sm: 'modal-sm',
    md: '',
    lg: 'modal-lg',
    xl: 'modal-xl',
    full: 'modal-fullscreen'
  }[size]

  if (!show) return null

  return (
    <div 
      className="modal show d-block" 
      onClick={handleBackdropClick}
      style={{ 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        zIndex: 1050,
        padding: '0.5rem'
      }}
    >
      <div className={`modal-dialog modal-dialog-centered modal-dialog-scrollable ${sizeClass}`}>
        <div className="modal-content" style={{ borderRadius: '16px' }}>
          <div className="modal-header" style={{ borderRadius: '16px 16px 0 0' }}>
            <h5 className="modal-title fw-semibold">{title}</h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close"
            />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              {children}
            </div>
            {showFooter && (
              <div className="modal-footer" style={{ borderRadius: '0 0 16px 16px', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary flex-grow-1" 
                  onClick={onClose}
                  disabled={isLoading}
                  style={{ minHeight: '44px', borderRadius: '8px' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary flex-grow-1"
                  disabled={submitDisabled || isLoading}
                  style={{ minHeight: '44px', borderRadius: '8px' }}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                      Saving...
                    </>
                  ) : submitText}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}

function ConfirmDialog({ 
  isOpen, 
  onClose, 
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  confirmVariant = 'danger',
  onConfirm,
  isLoading = false
}) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(isOpen)
  }, [isOpen])

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm()
    }
    onClose()
  }

  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    success: 'btn-primary',
    danger: 'btn-danger',
    warning: 'btn-warning',
    info: 'btn-info'
  }[confirmVariant] || 'btn-primary'

  const iconClass = {
    primary: 'bi-question-circle',
    danger: 'bi-exclamation-triangle',
    success: 'bi-check-circle',
    warning: 'bi-exclamation-triangle',
    info: 'bi-info-circle'
  }[confirmVariant] || 'bi-question-circle'

  return (
    <Modal
      isOpen={show}
      onClose={onClose}
      title={title}
      size="sm"
      showFooter={false}
    >
      <div className="text-center py-3">
        <div className="mb-3">
          <i className={`bi ${iconClass} display-1`} style={{ color: `var(--${confirmVariant})` }}></i>
        </div>
        <p className="mb-4" style={{ fontSize: '1rem' }}>{message}</p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <button 
            className="btn btn-secondary px-4" 
            onClick={onClose}
            disabled={isLoading}
            style={{ minHeight: '44px', borderRadius: '8px' }}
          >
            Cancel
          </button>
          <button 
            className={`btn ${variantClass} px-4}`}
            onClick={handleConfirm}
            disabled={isLoading}
            style={{ minHeight: '44px', borderRadius: '8px' }}
          >
            {isLoading ? (
              <span className="spinner-border spinner-border-sm" role="status" />
            ) : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export { Modal, ConfirmDialog }
export default Modal