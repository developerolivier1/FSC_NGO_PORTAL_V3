import React from 'react'

function Loading({ text = 'Loading...' }) {
  return (
    <div 
      className="d-flex flex-column justify-content-center align-items-center" 
      style={{ 
        minHeight: '300px',
        padding: '2rem'
      }}
    >
      <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">{text}</span>
      </div>
      <p className="text-muted mb-0" style={{ fontSize: '1rem' }}>{text}</p>
    </div>
  )
}

function PageLoading() {
  return (
    <div 
      className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center"
      style={{ 
        backgroundColor: 'rgba(255,255,255,0.95)',
        zIndex: 9999
      }}
    >
      <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="text-muted">Loading...</p>
    </div>
  )
}

function Skeleton({ height = '20px', width = '100%', rounded = false }) {
  return (
    <div 
      className="skeleton"
      style={{ 
        height, 
        width, 
        borderRadius: rounded ? '8px' : '4px'
      }} 
    />
  )
}

function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless">
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i}><Skeleton height="20px" width="80px" rounded /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: cols }).map((_, colIndex) => (
                <td key={colIndex}><Skeleton height="20px" /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CardSkeleton() {
  return (
    <div className="card border-0 shadow-sm" style={{ borderRadius: '16px' }}>
      <Skeleton height="150px" width="100%" rounded />
      <div className="card-body">
        <Skeleton height="24px" width="80%" rounded />
        <Skeleton height="16px" width="60%" rounded />
      </div>
    </div>
  )
}

export { Loading, PageLoading, Skeleton, TableSkeleton, CardSkeleton }
export default Loading