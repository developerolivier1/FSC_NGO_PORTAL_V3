import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Card from '../components/Card'
import Loading from '../components/Loading'

function Programs() {
  const [programs, setPrograms] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchPrograms()
  }, [page, search])

  const fetchPrograms = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 8, search, status: 'active' })
      const res = await api.get(`/programs?${params}`)
      setPrograms(res.data.data)
      setTotalPages(res.data.pagination.pages)
    } catch (error) {
      console.error('Failed to fetch programs')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1><i className="bi bi-briefcase me-2"></i>Our Programs</h1>
      </div>

      <div className="mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Search programs..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <Loading />
      ) : programs.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-briefcase fs-1 text-muted"></i>
          <p className="text-muted mt-3">No programs found</p>
        </div>
      ) : (
        <>
          <div className="row">
            {programs.map(program => (
              <div key={program.id} className="col-md-3 mb-4">
                <Card
                  title={program.title}
                  description={program.description}
                  image={program.image}
                  raised={program.raised_amount}
                  goal={program.goal_amount}
                  link={`/programs/${program.slug}`}
                />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <nav>
              <ul className="pagination justify-content-center">
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage(p => p - 1)}>Previous</button>
                </li>
                {[...Array(totalPages)].map((_, i) => (
                  <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
                  </li>
                ))}
                <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage(p => p + 1)}>Next</button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  )
}

export default Programs
