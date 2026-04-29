import React, { useState, useEffect, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext, ThemeContext } from '../App'
import LanguageSwitcher from '../i18n/LanguageSwitcher'
import api from '../services/api'

function Navbar() {
  const { user, logout } = useContext(AuthContext)
  const { darkMode, setDarkMode } = useContext(ThemeContext)
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const [unreadCount, setUnreadCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (user) {
      fetchUnreadCount()
      const interval = setInterval(fetchUnreadCount, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/chat/unread')
      setUnreadCount(res.data.data?.unread || 0)
    } catch (error) {
      console.error('Failed to fetch unread count')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home', icon: 'bi-house' },
    { to: '/articles', label: 'Articles', icon: 'bi-newspaper' },
    { to: '/programs', label: 'Programs', icon: 'bi-briefcase' },
    { to: '/events', label: 'Events', icon: 'bi-calendar-event' },
    { to: '/gallery', label: 'Gallery', icon: 'bi-images' },
    { to: '/contact', label: 'Contact', icon: 'bi-envelope' },
  ]

  const bgColor = darkMode ? '#1a1a2e' : (scrolled ? 'rgba(255,255,255,0.98)' : 'transparent')
  const textColor = darkMode || !scrolled ? '#fff' : '#1a1a2e'
  const brandColor = darkMode || !scrolled ? '#2ecc71' : '#2ecc71'

  return (
    <nav 
      className={`navbar navbar-expand-lg fixed-top ${scrolled ? 'shadow-sm' : ''}`}
      style={{ 
        backgroundColor: bgColor,
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        transition: 'all 0.3s ease',
        padding: scrolled ? '0.5rem 0' : '1rem 0',
        zIndex: 1030
      }}
    >
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <i className="bi bi-heart-pulse me-2" style={{ color: brandColor, fontSize: '1.5rem' }}></i>
          <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: textColor }}>FSC NGO</span>
        </Link>
        
        {/* Mobile: Language, Theme Toggle, Hamburger */}
        <div className="d-flex align-items-center gap-2 d-lg-none order-lg-last">
          <LanguageSwitcher />
          <button 
            className="btn btn-link p-2" 
            onClick={() => setDarkMode(!darkMode)}
            style={{ color: textColor, textDecoration: 'none' }}
          >
            <i className={`bi bi-${darkMode ? 'sun' : 'moon'} fs-5`}></i>
          </button>
          
          <button 
            className="navbar-toggler" 
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
            style={{ 
              borderColor: textColor,
              color: textColor
            }}
          >
            <i className="bi bi-list fs-4"></i>
          </button>
        </div>
        
        {/* Desktop: Language & Theme - hidden on mobile */}
        <div className="d-none d-lg-flex align-items-center gap-3 order-lg-last me-4">
          <LanguageSwitcher />
          <button 
            className="btn btn-link p-2" 
            onClick={() => setDarkMode(!darkMode)}
            style={{ color: textColor, textDecoration: 'none' }}
          >
            <i className={`bi bi-${darkMode ? 'sun' : 'moon'} fs-5`}></i>
          </button>
        </div>
        
        {/* Collapsible Menu */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.to}>
                <Link 
                  className="nav-link" 
                  to={link.to}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 500,
                    color: textColor
                  }}
                >
                  <i className={`${link.icon} me-1 d-none d-md-inline`}></i>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          
          {/* User Menu */}
          {token ? (
            <div className="dropdown">
              <button 
                className="btn d-flex align-items-center gap-2" 
                data-bs-toggle="dropdown"
                style={{ 
                  backgroundColor: '#2ecc71',
                  color: '#fff',
                  borderRadius: '50px',
                  padding: '0.375rem 1rem',
                  minHeight: '44px'
                }}
              >
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt="Avatar" 
                    className="rounded-circle" 
                    style={{ width: '28px', height: '28px', objectFit: 'cover' }} 
                  />
                ) : (
                  <i className="bi bi-person-circle"></i>
                )}
                <span className="d-none d-md-inline">{user?.name?.split(' ')[0]}</span>
                <i className="bi bi-chevron-down small"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end shadow-lg" style={{ borderRadius: '12px', padding: '0.5rem', minWidth: '200px' }}>
                <li>
                  <Link className="dropdown-item rounded-3 py-2" to="/dashboard">
                    <i className="bi bi-speedometer2 me-2"></i>Dashboard
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item rounded-3 py-2" to="/chat">
                    <i className="bi bi-chat-dots me-2"></i>Chat
                    {unreadCount > 0 && (
                      <span className="badge bg-danger ms-2">{unreadCount}</span>
                    )}
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item rounded-3 py-2" to="/profile">
                    <i className="bi bi-person-gear me-2"></i>Profile
                  </Link>
                </li>
                {(user?.role === 'admin' || user?.role === 'editor') && (
                  <>
                    <li><hr className="dropdown-divider my-2" /></li>
                    <li>
                      <Link className="dropdown-item rounded-3 py-2" to="/admin">
                        <i className="bi bi-shield-check me-2"></i>Admin Panel
                      </Link>
                    </li>
                  </>
                )}
                <li><hr className="dropdown-divider my-2" /></li>
                <li>
                  <button className="dropdown-item rounded-3 py-2 text-danger" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>Logout
                  </button>
                </li>
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </nav>
  )
}

export default Navbar