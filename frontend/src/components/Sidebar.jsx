import React, { useContext, useState } from 'react'
import { AuthContext } from '../App'
import { Link } from 'react-router-dom'

function Sidebar() {
  const { user } = useContext(AuthContext)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAdmin = user?.role === 'admin'
  const isEditor = user?.role === 'editor'

  return (
    <>
      {/* Mobile toggle button */}
      <button 
        className="btn btn-primary d-lg-none position-fixed"
        style={{ top: '70px', left: '10px', zIndex: 1001 }}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <i className={`bi bi-${mobileOpen ? 'x-lg' : 'list'}`}></i>
      </button>

      <div 
        className={`sidebar text-light p-3 ${mobileOpen ? 'show' : ''}`}
        style={{ 
          minWidth: '250px',
          width: '250px',
          position: 'fixed',
          height: '100vh',
          overflowY: 'auto',
          zIndex: 1000,
          transition: 'left 0.3s ease'
        }}
      >
        <div className="text-center mb-4 d-none d-lg-block">
          <i className="bi bi-person-circle fs-1"></i>
          <h5 className="mt-2 mb-0">{user?.name}</h5>
          <small className="text-muted">{user?.role}</small>
        </div>
        <hr className="bg-secondary" />
        <ul className="nav flex-column">
          <li className="nav-item">
            <Link to="/dashboard" className="nav-link">
              <i className="bi bi-speedometer2 me-2"></i><span className="d-none d-lg-inline">Dashboard</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/profile" className="nav-link">
              <i className="bi bi-person me-2"></i><span className="d-none d-lg-inline">My Profile</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/donate" className="nav-link">
              <i className="bi bi-heart me-2"></i><span className="d-none d-lg-inline">Donate</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/dashboard#liked" className="nav-link">
              <i className="bi bi-hand-thumbs-up me-2"></i><span className="d-none d-lg-inline">Liked Content</span>
            </Link>
          </li>
          {isAdmin && (
            <>
              <hr className="bg-secondary my-2" />
              <li className="nav-item">
                <Link to="/admin" className="nav-link">
                  <i className="bi bi-grid me-2"></i><span className="d-none d-lg-inline">Overview</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/chat" className="nav-link">
                  <i className="bi bi-chat-dots me-2"></i><span className="d-none d-lg-inline">Chat</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/users" className="nav-link">
                  <i className="bi bi-people me-2"></i><span className="d-none d-lg-inline">Manage Users</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/articles" className="nav-link">
                  <i className="bi bi-file-text me-2"></i><span className="d-none d-lg-inline">Manage Articles</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/programs" className="nav-link">
                  <i className="bi bi-briefcase me-2"></i><span className="d-none d-lg-inline">Manage Programs</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/events" className="nav-link">
                  <i className="bi bi-calendar-event me-2"></i><span className="d-none d-lg-inline">Manage Events</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/donations" className="nav-link">
                  <i className="bi bi-currency-dollar me-2"></i><span className="d-none d-lg-inline">View Donations</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/categories" className="nav-link">
                  <i className="bi bi-folder me-2"></i><span className="d-none d-lg-inline">Categories</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/admin/sms" className="nav-link">
                  <i className="bi bi-chat-dots me-2"></i><span className="d-none d-lg-inline">SMS & Chat</span>
                </Link>
              </li>
            </>
          )}
          {(isAdmin || isEditor) && (
            <li className="nav-item">
              <Link to="/admin/articles" className="nav-link">
                <i className="bi bi-plus-circle me-2"></i><span className="d-none d-lg-inline">Create Content</span>
              </Link>
            </li>
          )}
        </ul>
      </div>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div 
          className="position-fixed d-lg-none"
          style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999 }}
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  )
}

export default Sidebar