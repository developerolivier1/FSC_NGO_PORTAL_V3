import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Sidebar from '../../components/Sidebar'
import Loading from '../../components/Loading'
import { BarChart, DonutChart } from '../../components/Charts'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
    fetchCharts()
  }, [])

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/analytics/dashboard')
      setStats(res.data.data)
    } catch (error) {
      console.error('Failed to fetch dashboard')
    } finally {
      setLoading(false)
    }
  }

  const fetchCharts = async () => {
    try {
      const res = await api.get('/analytics/charts')
      setChartData(res.data.data)
    } catch (error) {
      console.error('Failed to fetch charts')
    }
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 bg-light admin-content">
        <div className="container-fluid">
          <h2 className="mb-4"><i className="bi bi-grid me-2"></i>Admin Dashboard</h2>

          <div className="row mb-4">
            <div className="col-md-2 col-6 mb-3">
              <div className="card stat-card h-100">
                <div className="card-body text-center">
                  <i className="bi bi-people fs-2 text-primary mb-2"></i>
                  <h3>{stats?.totals?.users || 0}</h3>
                  <p className="text-muted mb-0">Users</p>
                </div>
              </div>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <div className="card stat-card-blue h-100">
                <div className="card-body text-center">
                  <i className="bi bi-file-text fs-2 text-info mb-2"></i>
                  <h3>{stats?.totals?.articles || 0}</h3>
                  <p className="text-muted mb-0">Articles</p>
                </div>
              </div>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <div className="card stat-card-orange h-100">
                <div className="card-body text-center">
                  <i className="bi bi-briefcase fs-2 text-warning mb-2"></i>
                  <h3>{stats?.totals?.programs || 0}</h3>
                  <p className="text-muted mb-0">Programs</p>
                </div>
              </div>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <div className="card stat-card-red h-100">
                <div className="card-body text-center">
                  <i className="bi bi-calendar-event fs-2 text-danger mb-2"></i>
                  <h3>{stats?.totals?.events || 0}</h3>
                  <p className="text-muted mb-0">Events</p>
                </div>
              </div>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <div className="card stat-card h-100">
                <div className="card-body text-center">
                  <i className="bi bi-heart fs-2 text-success mb-2"></i>
                  <h3>{stats?.totals?.donations || 0}</h3>
                  <p className="text-muted mb-0">Donations</p>
                </div>
              </div>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <div className="card stat-card-blue h-100">
                <div className="card-body text-center">
                  <i className="bi bi-currency-dollar fs-2 text-success mb-2"></i>
                  <h3>${(stats?.totals?.totalAmount || 0).toLocaleString()}</h3>
                  <p className="text-muted mb-0">Total Raised</p>
                </div>
              </div>
            </div>
          </div>

          {chartData && (
            <div className="row mb-4">
              <div className="col-lg-8 mb-4">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0"><i className="bi bi-graph-up me-2"></i>User Registrations (Last 12 Months)</h5>
                  </div>
                  <div className="card-body">
                    <BarChart 
                      data={chartData.monthlyUsers?.map(d => ({ label: d.month, value: d.count }))} 
                      title=""
                    />
                  </div>
                </div>
              </div>
              <div className="col-lg-4 mb-4">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0"><i className="bi bi-pie-chart me-2"></i>Content Types</h5>
                  </div>
                  <div className="card-body">
                    <DonutChart 
                      data={chartData.contentTypeStats?.map(d => ({ label: d.content_type, value: d.count }))} 
                      title=""
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="row">
            <div className="col-lg-6 mb-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0"><i className="bi bi-people me-2"></i>Recent Users</h5>
                </div>
                <div className="card-body">
                  {stats?.recentUsers?.length > 0 ? (
                    <div className="list-group">
                      {stats.recentUsers.map(user => (
                        <div key={user.id} className="list-group-item d-flex justify-content-between align-items-center">
                          <div>
                            <strong>{user.name}</strong>
                            <br />
                            <small className="text-muted">{user.email}</small>
                          </div>
                          <span className="badge bg-primary">{user.role}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">No users yet</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6 mb-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0"><i className="bi bi-heart me-2"></i>Recent Donations</h5>
                </div>
                <div className="card-body">
                  {stats?.recentDonations?.length > 0 ? (
                    <div className="list-group">
                      {stats.recentDonations.map(d => (
                        <div key={d.id} className="list-group-item d-flex justify-content-between align-items-center">
                          <div>
                            <strong>{d.donor || d.donor_name || 'Anonymous'}</strong>
                            <br />
                            <small className="text-muted">{d.program_title || 'General Fund'}</small>
                          </div>
                          <span className="badge bg-success">${parseFloat(d.amount).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">No donations yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-3 mb-3">
              <Link to="/admin/users" className="btn btn-primary w-100">
                <i className="bi bi-people me-2"></i>Manage Users
              </Link>
            </div>
            <div className="col-md-3 mb-3">
              <Link to="/admin/articles" className="btn btn-info w-100 text-white">
                <i className="bi bi-file-text me-2"></i>Manage Articles
              </Link>
            </div>
            <div className="col-md-3 mb-3">
              <Link to="/admin/programs" className="btn btn-warning w-100">
                <i className="bi bi-briefcase me-2"></i>Manage Programs
              </Link>
            </div>
            <div className="col-md-3 mb-3">
              <Link to="/admin/events" className="btn btn-danger w-100">
                <i className="bi bi-calendar-event me-2"></i>Manage Events
              </Link>
            </div>
          </div>
          
          <div className="row mt-3">
            <div className="col-md-4 mb-3">
              <Link to="/admin/categories" className="btn btn-secondary w-100">
                <i className="bi bi-folder me-2"></i>Manage Categories
              </Link>
            </div>
            <div className="col-md-4 mb-3">
              <Link to="/admin/donations" className="btn btn-success w-100">
                <i className="bi bi-currency-dollar me-2"></i>View Donations
              </Link>
            </div>
            <div className="col-md-4 mb-3">
              <Link to="/" className="btn btn-outline-primary w-100">
                <i className="bi bi-house me-2"></i>View Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
