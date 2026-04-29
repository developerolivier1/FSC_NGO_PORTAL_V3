import React, { useState, useEffect, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../App'
import Sidebar from '../components/Sidebar'

function Dashboard() {
  const { user } = useContext(AuthContext)
  const [activeTab, setActiveTab] = useState('donations')

  useEffect(() => {
    console.log('Dashboard render, user:', user)
  }, [user])

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 admin-content">
        <div className="container-fluid">
          <h2 className="mb-4"><i className="bi bi-speedometer2 me-2"></i>User Dashboard</h2>

          <div className="row mb-4">
            <div className="col-md-4">
              <div className="card stat-card h-100">
                <div className="card-body">
                  <i className="bi bi-heart fs-1 text-danger mb-2"></i>
                  <h3>$0</h3>
                  <p className="text-muted mb-0">Total Donated</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card stat-card-blue h-100">
                <div className="card-body">
                  <i className="bi bi-receipt fs-1 text-info mb-2"></i>
                  <h3>0</h3>
                  <p className="text-muted mb-0">Donations Made</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card stat-card-orange h-100">
                <div className="card-body">
                  <i className="bi bi-hand-thumbs-up fs-1 text-warning mb-2"></i>
                  <h3>0</h3>
                  <p className="text-muted mb-0">Items Liked</p>
                </div>
              </div>
            </div>
          </div>

          <ul className="nav nav-tabs mb-4">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'donations' ? 'active' : ''}`}
                onClick={() => setActiveTab('donations')}
              >
                <i className="bi bi-heart me-2"></i>My Donations
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'liked' ? 'active' : ''}`}
                onClick={() => setActiveTab('liked')}
              >
                <i className="bi bi-hand-thumbs-up me-2"></i>Liked Content
              </button>
            </li>
          </ul>

          {activeTab === 'donations' && (
            <div className="card">
              <div className="card-body">
                <div className="text-center py-5">
                  <i className="bi bi-heart fs-1 text-muted"></i>
                  <p className="text-muted mt-3">No donations yet</p>
                  <Link to="/donate" className="btn btn-primary">Make Your First Donation</Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'liked' && (
            <div className="card">
              <div className="card-body">
                <div className="text-center py-5">
                  <i className="bi bi-hand-thumbs-up fs-1 text-muted"></i>
                  <p className="text-muted mt-3">No liked content yet</p>
                  <Link to="/articles" className="btn btn-primary">Browse Articles</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard