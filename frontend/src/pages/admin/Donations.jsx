import React, { useState, useEffect } from 'react'
import api from '../../services/api'
import Sidebar from '../../components/Sidebar'
import Loading from '../../components/Loading'

function AdminDonations() {
  const [donations, setDonations] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [filterMethod, setFilterMethod] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  useEffect(() => {
    fetchDonations()
    fetchStats()
  }, [page, filterMethod, filterStatus])

  const fetchDonations = async () => {
    try {
      let url = `/donations?page=${page}&limit=20`
      if (filterMethod) url += `&payment_method=${filterMethod}`
      if (filterStatus) url += `&status=${filterStatus}`
      const res = await api.get(url)
      setDonations(res.data.data)
    } catch (error) {
      console.error('Failed to fetch donations')
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await api.get('/donations/stats')
      setStats(res.data.data)
    } catch (error) {
      console.error('Failed to fetch stats')
    }
  }

  // Format FRW currency
  const formatFRW = (amount, currency = 'FRW') => {
    if (currency === 'FRW' || currency === 'RWF') {
      return new Intl.NumberFormat('en-RW', {
        style: 'currency',
        currency: 'RWF',
        minimumFractionDigits: 0
      }).format(amount)
    }
    return `$${parseFloat(amount).toLocaleString()}`
  }

  const getPaymentMethodBadge = (method) => {
    const methodUpper = method?.toUpperCase()
    if (methodUpper === 'MTN') {
      return <span className="badge bg-warning text-dark"><i className="bi bi-phone me-1"></i>MTN</span>
    } else if (methodUpper === 'AIRTEL') {
      return <span className="badge bg-danger"><i className="bi bi-phone me-1"></i>Airtel</span>
    } else if (methodUpper === 'STRIPE') {
      return <span className="badge bg-primary">Stripe</span>
    } else if (methodUpper === 'PAYPAL') {
      return <span className="badge bg-info">PayPal</span>
    }
    return <span className="badge bg-secondary">{method}</span>
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 bg-light admin-content">
        <div className="container-fluid">
          <h2 className="mb-4"><i className="bi bi-currency-dollar me-2"></i>Donations Overview</h2>

          {stats && (
            <div className="row mb-4">
              <div className="col-md-3 col-6 mb-3">
                <div className="card stat-card h-100">
                  <div className="card-body text-center">
                    <i className="bi bi-receipt fs-2 text-primary mb-2"></i>
                    <h3>{stats.totalDonations}</h3>
                    <p className="text-muted mb-0">Total Donations</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6 mb-3">
                <div className="card stat-card-green h-100">
                  <div className="card-body text-center">
                    <i className="bi bi-currency-exchange fs-2 text-success mb-2"></i>
                    <h3>{formatFRW(stats.totalAmount)}</h3>
                    <p className="text-muted mb-0">Total Amount</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6 mb-3">
                <div className="card stat-card-blue h-100">
                  <div className="card-body text-center">
                    <i className="bi bi-graph-up fs-2 text-info mb-2"></i>
                    <h3>{formatFRW(stats.averageDonation)}</h3>
                    <p className="text-muted mb-0">Average Donation</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6 mb-3">
                <div className="card stat-card-orange h-100">
                  <div className="card-body text-center">
                    <i className="bi bi-star fs-2 text-warning mb-2"></i>
                    <h3>{stats.topPrograms[0]?.total ? formatFRW(stats.topPrograms[0].total) : 'FRW 0'}</h3>
                    <p className="text-muted mb-0">Top Program</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {stats?.topPrograms?.length > 0 && (
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0"><i className="bi bi-trophy me-2"></i>Top Programs by Donations</h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Program</th>
                        <th>Donations</th>
                        <th>Total Raised</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.topPrograms.map((p, i) => (
                        <tr key={p.id}>
                          <td>
                            {i === 0 && <i className="bi bi-trophy text-warning me-2"></i>}
                            {p.title}
                          </td>
                          <td>{p.donations}</td>
                          <td className="text-success">{formatFRW(p.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0"><i className="bi bi-list me-2"></i>All Donations</h5>
              <div className="d-flex gap-2">
                <select className="form-select form-select-sm" style={{ maxWidth: '150px' }} value={filterMethod} onChange={(e) => setFilterMethod(e.target.value)}>
                  <option value="">All Methods</option>
                  <option value="mtn">MTN</option>
                  <option value="airtel">Airtel</option>
                  <option value="stripe">Stripe</option>
                </select>
                <select className="form-select form-select-sm" style={{ maxWidth: '150px' }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Donor</th>
                      <th>Program</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map(d => (
                      <tr key={d.id}>
                        <td>#{d.id}</td>
                        <td>{d.anonymous ? 'Anonymous' : (d.donor_name_full || d.donor_name)}</td>
                        <td>{d.program_title || 'General Fund'}</td>
                        <td className="text-success fw-bold">{formatFRW(d.amount, d.currency)}</td>
                        <td>{getPaymentMethodBadge(d.payment_method)}</td>
                        <td><span className={`badge ${d.payment_status === 'completed' ? 'bg-success' : 'bg-warning'}`}>{d.payment_status}</span></td>
                        <td>{new Date(d.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {donations.length > 20 && (
                <nav>
                  <ul className="pagination justify-content-center mt-3">
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(p => p - 1)}>Previous</button>
                    </li>
                    <li className={`page-item ${page === 1 ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => setPage(1)}>1</button>
                    </li>
                    <li className={`page-item ${page === 2 ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => setPage(2)}>2</button>
                    </li>
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(p => p + 1)}>Next</button>
                    </li>
                  </ul>
                </nav>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDonations
