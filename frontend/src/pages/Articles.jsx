import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Card from '../components/Card'
import Loading from '../components/Loading'

function Articles() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchArticles()
  }, [page, search])

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 9, search })
      const res = await api.get(`/articles?${params}`)
      setArticles(res.data.data)
      setTotalPages(res.data.pagination.pages)
    } catch (error) {
      console.error('Failed to fetch articles')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1><i className="bi bi-newspaper me-2"></i>Articles</h1>
      </div>

      <div className="mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Search articles..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <Loading />
      ) : articles.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-file-text fs-1 text-muted"></i>
          <p className="text-muted mt-3">No articles found</p>
        </div>
      ) : (
        <>
          <div className="row">
            {articles.map(article => (
              <div key={article.id} className="col-md-4 mb-4">
                <Card
                  title={article.title}
                  description={article.excerpt}
                  image={article.image}
                  likes={article.likes_count}
                  date={article.created_at}
                  link={`/articles/${article.slug}`}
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

export default Articles
