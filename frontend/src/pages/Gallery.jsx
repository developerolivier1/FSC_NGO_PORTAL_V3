import React, { useState, useEffect } from 'react'
import api from '../services/api'
import Loading from '../components/Loading'

function Gallery() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(null)

  useEffect(() => {
    fetchGallery()
  }, [])

  const fetchGallery = async () => {
    try {
      const res = await api.get('/gallery')
      setImages(res.data.data)
    } catch (error) {
      console.error('Failed to fetch gallery')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5 fade-in">
      <h1 className="mb-4"><i className="bi bi-images me-2"></i>Photo Gallery</h1>

      {loading ? (
        <Loading />
      ) : images.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-images fs-1 text-muted"></i>
          <p className="text-muted mt-3">No images in gallery</p>
        </div>
      ) : (
        <div className="row g-3">
          {images.map(img => (
            <div key={img.id} className="col-md-3 col-6">
              <div 
                className="card cursor-pointer" 
                onClick={() => setSelectedImage(img)}
              >
                <img 
                  src={img.image} 
                  alt={img.title} 
                  className="card-img-top" 
                  style={{ height: '200px', objectFit: 'cover', cursor: 'pointer' }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedImage && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.9)' }} onClick={() => setSelectedImage(null)}>
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content bg-dark text-white">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">{selectedImage.title || 'Gallery Image'}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedImage(null)}></button>
              </div>
              <div className="modal-body text-center">
                <img src={selectedImage.image} alt={selectedImage.title} className="img-fluid" />
                {selectedImage.description && (
                  <p className="mt-3">{selectedImage.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Gallery
