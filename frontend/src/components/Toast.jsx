import React from 'react'

function Toast({ toasts }) {
  const getIcon = (type) => {
    switch(type) {
      case 'error': return 'exclamation-circle'
      case 'success': return 'check-circle'
      case 'warning': return 'exclamation-triangle'
      default: return 'info-circle'
    }
  }

  return (
    <div className="toast-container position-fixed top-0 end-0 p-3" style={{ zIndex: 1100 }}>
      {toasts.map(toast => (
        <div 
          key={toast.id} 
          className={`toast show text-white bg-${toast.type === 'error' ? 'danger' : toast.type === 'success' ? 'success' : toast.type === 'warning' ? 'warning' : 'info'} mb-2`}
          role="alert"
          style={{ 
            minWidth: '300px',
            animation: 'slideIn 0.3s ease-out, fadeOut 0.3s ease-in 2.7s forwards'
          }}
        >
          <div className="toast-body d-flex align-items-center">
            <i className={`bi bi-${getIcon(toast.type)} me-2 fs-5`}></i>
            <span className="flex-grow-1">{toast.message}</span>
          </div>
          <div 
            className="progress-bar" 
            style={{ 
              height: '3px', 
              background: 'rgba(255,255,255,0.3)',
              animation: 'progressShrink 3s linear forwards'
            }}
          ></div>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes progressShrink {
          from { width: 100%; }
          to { width: 0%; }
        }
        .toast {
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .bg-warning {
          color: #000 !important;
        }
      `}</style>
    </div>
  )
}

export default Toast