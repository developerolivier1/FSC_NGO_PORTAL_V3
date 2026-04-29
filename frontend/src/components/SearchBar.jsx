import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ articles: [], programs: [], events: [] })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) {
        search(query)
      } else {
        setResults({ articles: [], programs: [], events: [] })
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  const search = async (q) => {
    setLoading(true)
    try {
      const res = await api.get(`/public/search?q=${encodeURIComponent(q)}`)
      setResults(res.data.data)
    } catch (error) {
      console.error('Search failed')
    } finally {
      setLoading(false)
    }
  }

  const totalResults = (results.articles?.length || 0) + (results.programs?.length || 0) + (results.events?.length || 0)

  return (
    <div className="position-relative" style={{ zIndex: 100 }}>
      <div 
        className="card border-0 shadow-lg"
        style={{ borderRadius: '16px' }}
      >
        <div className="card-body p-2">
          <div className="input-group">
            <span className="input-group-text bg-white border-0">
              {loading ? (
                <span className="spinner-border spinner-border-sm text-success"></span>
              ) : (
                <i className="bi bi-search text-muted"></i>
              )}
            </span>
            <input
              type="text"
              className="form-control border-0"
              placeholder="Search articles, programs, events..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ boxShadow: 'none' }}
            />
          </div>
        </div>
        
        {/* Search Results */}
        {query.length >= 2 && (
          <div className="card-body border-top p-0" style={{ maxHeight: '350px', overflowY: 'auto' }}>
            {totalResults === 0 ? (
              <div className="p-3 text-center text-muted">
                No results found for "{query}"
              </div>
            ) : (
              <>
                {results.articles?.length > 0 && (
                  <div className="p-2 bg-light fw-semibold small">Articles</div>
                )}
                {results.articles?.slice(0, 3).map((item, i) => (
                  <Link 
                    key={i}
                    to={`/articles/${item.slug}`}
                    className="dropdown-item d-flex align-items-center"
                  >
                    <i className="bi bi-file-text me-2 text-muted"></i>
                    <span>{item.title}</span>
                  </Link>
                ))}
                
                {results.programs?.length > 0 && (
                  <div className="p-2 bg-light fw-semibold small">Programs</div>
                )}
                {results.programs?.slice(0, 3).map((item, i) => (
                  <Link 
                    key={i}
                    to={`/programs/${item.slug}`}
                    className="dropdown-item d-flex align-items-center"
                  >
                    <i className="bi bi-briefcase me-2 text-muted"></i>
                    <span>{item.title}</span>
                  </Link>
                ))}
                
                {results.events?.length > 0 && (
                  <div className="p-2 bg-light fw-semibold small">Events</div>
                )}
                {results.events?.slice(0, 3).map((item, i) => (
                  <Link 
                    key={i}
                    to={`/events/${item.slug}`}
                    className="dropdown-item d-flex align-items-center"
                  >
                    <i className="bi bi-calendar-event me-2 text-muted"></i>
                    <span>{item.title}</span>
                  </Link>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchBar