import React from 'react'
import { Link } from 'react-router-dom'

function Card({ title, description, image, link, likes, date, location, raised, goal, category }) {
  const isProgram = raised !== undefined && goal !== undefined
  
  return (
    <div 
      className="card h-100 border-0 shadow-sm" 
      style={{ 
        borderRadius: '16px', 
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        overflow: 'hidden'
      }}
    >
      <Link to={link} style={{ textDecoration: 'none' }}>
        {/* Image */}
        {image && (
          <div className="position-relative">
            <img 
              src={image}
              className="card-img-top" 
              alt={title}
              loading="lazy"
              style={{ 
                height: '180px', 
                objectFit: 'cover',
                width: '100%'
              }}
            />
            {category && (
              <span className="position-absolute badge bg-primary m-2">
                {category}
              </span>
            )}
          </div>
        )}
        
        {/* Body */}
        <div className="card-body d-flex flex-column p-3">
          <h5 className="card-title fw-semibold mb-2" style={{ fontSize: '1rem', color: '#1a1a2e' }}>
            {title}
          </h5>
          
          {description && (
            <p className="card-text text-muted mb-2" style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
              {description.length > 80 ? description.substring(0, 80) + '...' : description}
            </p>
          )}
          
          {/* Program Progress */}
          {isProgram && goal > 0 && (
            <div className="mt-auto">
              <div className="progress mb-2" style={{ height: '6px', borderRadius: '3px' }}>
                <div 
                  className="progress-bar bg-success" 
                  role="progressbar" 
                  style={{ width: `${Math.min((raised / goal) * 100, 100)}%` }}
                />
              </div>
              <small className="text-muted">
                ${(raised || 0).toLocaleString()} / ${goal.toLocaleString()}
              </small>
            </div>
          )}
          
          {/* Meta Info */}
          <div className="mt-2 d-flex justify-content-between align-items-center">
            {date && (
              <small className="text-muted">
                <i className="bi bi-calendar me-1"></i>
                {new Date(date).toLocaleDateString()}
              </small>
            )}
            {likes !== undefined && (
              <small className="text-muted">
                <i className="bi bi-hand-thumbs-up me-1"></i>
                {likes}
              </small>
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}

export default Card