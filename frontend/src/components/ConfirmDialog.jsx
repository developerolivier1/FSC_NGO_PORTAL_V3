import React from 'react'

function ConfirmDialog({ 
  show, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action', 
  message = 'Are you sure?', 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  type = 'danger'
}) {
  if (!show) return null

  const typeClass = {
    danger: 'bg-danger',
    warning: 'bg-warning',
    info: 'bg-info',
    success: 'bg-success'
  }

  const iconMap = {
    danger: 'bi-exclamation-triangle',
    warning: 'bi-exclamation-triangle',
    info: 'bi-info-circle',
    success: 'bi-check-circle'
  }

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', animation: 'fadeIn 0.2s ease-out' }}>
      <div className="modal-dialog modal-sm modal-dialog-centered">
        <div className="modal-content" style={{ animation: 'slideIn 0.3s ease-out' }}>
          <div className={`modal-header ${typeClass[type]} text-white`}>
            <h5 className="modal-title">{title}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body text-center py-4">
            <i className={`bi ${iconMap[type]} fs-1 mb-3 d-block ${type === 'warning' ? 'text-warning' : 'text-muted'}`}></i>
            <p className="mb-0">{message}</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ animation: 'fadeIn 0.3s ease-out' }}>
              {cancelText}
            </button>
            <button type="button" className={`btn btn-${type}`} onClick={onConfirm} style={{ animation: 'fadeIn 0.3s ease-out' }}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

export default ConfirmDialog