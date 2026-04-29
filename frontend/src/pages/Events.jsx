import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Card from '../components/Card'
import Loading from '../components/Loading'

function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState('upcoming')

  useEffect(() => {
    fetchEvents()
  }, [page, filter])

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 9, upcoming: filter === 'upcoming' ? 'true' : 'false' })
      if (filter !== 'upcoming') params.append('status', filter)
      const res = await api.get(`/events?${params}`)
      setEvents(res.data.data)
      setTotalPages(res.data.pagination.pages)
    } catch (error) {
      console.error('Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1><i className="bi bi-calendar-event me-2"></i>Events</h1>
        <div className="btn-group">
          <button 
            className={`btn ${filter === 'upcoming' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('upcoming')}
          >
            Upcoming
          </button>
          <button 
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('all')}
          >
            All Events
          </button>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : events.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-calendar-x fs-1 text-muted"></i>
          <p className="text-muted mt-3">No events found</p>
        </div>
      ) : (
        <>
          <div className="row">
            {events.map(event => (
              <div key={event.id} className="col-md-4 mb-4">
                <Card
                  title={event.title}
                  description={event.description}
                  image={event.image}
                  location={event.location}
                  date={event.date}
                  likes={event.likes_count}
                  link={`/events/${event.slug}`}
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

export default Events
