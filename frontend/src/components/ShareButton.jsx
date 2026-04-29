import React from 'react'
import { useContext } from 'react'
import { ToastContext } from '../App'

function ShareButton({ url, title }) {
  const { showToast } = useContext(ToastContext)

  const shareUrl = `${window.location.origin}${url}`

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank')
  }

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`, '_blank')
  }

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + shareUrl)}`, '_blank')
  }

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl)
    showToast('Link copied to clipboard!', 'success')
  }

  return (
    <div className="btn-group">
      <button className="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown">
        <i className="bi bi-share me-1"></i>Share
      </button>
      <ul className="dropdown-menu dropdown-menu-end">
        <li>
          <button className="dropdown-item" onClick={shareToFacebook}>
            <i className="bi bi-facebook me-2 text-primary"></i>Facebook
          </button>
        </li>
        <li>
          <button className="dropdown-item" onClick={shareToTwitter}>
            <i className="bi bi-twitter-x me-2"></i>Twitter
          </button>
        </li>
        <li>
          <button className="dropdown-item" onClick={shareToWhatsApp}>
            <i className="bi bi-whatsapp me-2 text-success"></i>WhatsApp
          </button>
        </li>
        <li><hr className="dropdown-divider" /></li>
        <li>
          <button className="dropdown-item" onClick={copyLink}>
            <i className="bi bi-link-45deg me-2"></i>Copy Link
          </button>
        </li>
      </ul>
    </div>
  )
}

export default ShareButton
