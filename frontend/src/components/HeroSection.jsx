import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const heroImages = [
  { url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1920&q=80', alt: 'Community volunteering' },
  { url: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1920&q=80', alt: 'Charity donation' },
  { url: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1920&q=80', alt: 'Healthcare program' },
  { url: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1920&q=80', alt: 'Education program' },
  { url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1920&q=80', alt: 'Community support' }
]

function HeroSection({ 
  title = "Empowering Communities, Changing Lives", 
  subtitle = "Join us in creating sustainable impact through education, healthcare, and development programs",
  showButtons = true,
  interval = 5000
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === heroImages.length - 1 ? 0 : prevIndex + 1
      )
    }, interval)

    return () => clearInterval(timer)
  }, [loaded, interval])

  return (
    <div 
      className="position-relative d-flex align-items-center justify-content-center overflow-hidden"
      style={{ minHeight: '75vh' }}
    >
      {/* Background Image */}
      {heroImages.map((img, index) => (
        <div
          key={index}
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background: `url(${img.url}) center/cover no-repeat`,
            opacity: index === currentIndex ? 1 : 0,
            transition: 'opacity 0.8s ease-in-out'
          }}
        />
      ))}
      
      {/* Gradient Overlay */}
      <div 
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ 
          background: 'linear-gradient(135deg, rgba(46, 204, 113, 0.85) 0%, rgba(27, 118, 60, 0.85) 50%, rgba(30, 90, 50, 0.85) 100%)',
          opacity: 0.9
        }}
      />
      
      {/* Content */}
      <div className="container position-relative text-center text-white px-3 px-md-4">
        <h1 
          className="display-4 display-md-2 fw-bold mb-3"
          data-aos="fade-up"
          data-aos-duration="800"
        >
          {title}
        </h1>
        
        <p 
          className="lead lead-lg mb-4 mx-auto"
          style={{ maxWidth: '700px' }}
          data-aos="fade-up"
          data-aos-duration="800"
          data-aos-delay="200"
        >
          {subtitle}
        </p>
        
        {showButtons && (
          <div 
            className="d-flex gap-3 justify-content-center flex-wrap"
            data-aos="fade-up"
            data-aos-duration="800"
            data-aos-delay="400"
          >
            <Link 
              to="/donate" 
              className="btn btn-light text-success btn-lg px-4 py-3"
              style={{ borderRadius: '12px', minWidth: '160px' }}
            >
              <i className="bi bi-heart-fill me-2"></i>
              Donate Now
            </Link>
            <Link 
              to="/contact" 
              className="btn btn-outline-light btn-lg px-4 py-3"
              style={{ borderRadius: '12px', minWidth: '160px' }}
            >
              <i className="bi bi-envelope me-2"></i>
              Get Involved
            </Link>
          </div>
        )}
      </div>
      
      {/* Navigation Arrows - Desktop Only */}
      {loaded && (
        <>
          <button 
            className="btn position-absolute start-0 d-none d-md-flex align-items-center justify-content-center"
            onClick={() => setCurrentIndex(currentIndex === 0 ? heroImages.length - 1 : currentIndex - 1)}
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none',
              color: 'white',
              width: '50px', 
              height: '50px', 
              borderRadius: '50%',
              marginLeft: '1rem'
            }}
            aria-label="Previous slide"
          >
            <i className="bi bi-chevron-left fs-4"></i>
          </button>
          
          <button 
            className="btn position-absolute end-0 d-none d-md-flex align-items-center justify-content-center"
            onClick={() => setCurrentIndex(currentIndex === heroImages.length - 1 ? 0 : currentIndex + 1)}
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none',
              color: 'white',
              width: '50px', 
              height: '50px', 
              borderRadius: '50%',
              marginRight: '1rem'
            }}
            aria-label="Next slide"
          >
            <i className="bi bi-chevron-right fs-4"></i>
          </button>
        </>
      )}
      
      {/* Dots */}
      <div className="position-absolute bottom-4 start-50 translate-middle-x d-flex gap-2">
        {heroImages.map((_, index) => (
          <button
            key={index}
            className="btn p-0"
            style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '50%',
              border: '2px solid white',
              background: index === currentIndex ? 'white' : 'transparent',
              transition: 'all 0.3s ease'
            }}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroSection