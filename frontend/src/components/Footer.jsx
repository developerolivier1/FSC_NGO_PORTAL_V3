import React from 'react'
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer text-white py-4 mt-5">
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-3">
            <h5><i className="bi bi-heart-pulse me-2 text-success"></i>FSC NGO Portal</h5>
            <p style={{ color: '#b0b0b0' }}>Empowering communities, changing lives through sustainable development and social impact programs.</p>
          </div>
          <div className="col-md-2 mb-3">
            <h6 className="text-white">Quick Links</h6>
            <ul className="list-unstyled">
              <li><Link to="/articles" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Articles</Link></li>
              <li><Link to="/programs" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Programs</Link></li>
              <li><Link to="/events" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Events</Link></li>
              <li><Link to="/gallery" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Gallery</Link></li>
            </ul>
          </div>
          <div className="col-md-2 mb-3">
            <h6 className="text-white">Get Involved</h6>
            <ul className="list-unstyled">
              <li><Link to="/donate" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Donate</Link></li>
              <li><Link to="/contact" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Volunteer</Link></li>
              <li><Link to="/contact" className="text-decoration-none" style={{ color: '#b0b0b0' }}>Partner</Link></li>
            </ul>
          </div>
          <div className="col-md-4 mb-3">
            <h6 className="text-white">Contact Us</h6>
            <p className="mb-1" style={{ color: '#b0b0b0' }}><i className="bi bi-envelope me-2"></i>contact@fscngo.org</p>
            <p className="mb-1" style={{ color: '#b0b0b0' }}><i className="bi bi-telephone me-2"></i>+1 234 567 890</p>
            <div className="d-flex gap-3 mt-3">
              <a href="#" className="text-decoration-none" style={{ color: '#b0b0b0', fontSize: '1.5rem' }}><i className="bi bi-facebook"></i></a>
              <a href="#" className="text-decoration-none" style={{ color: '#b0b0b0', fontSize: '1.5rem' }}><i className="bi bi-twitter-x"></i></a>
              <a href="#" className="text-decoration-none" style={{ color: '#b0b0b0', fontSize: '1.5rem' }}><i className="bi bi-instagram"></i></a>
              <a href="#" className="text-decoration-none" style={{ color: '#b0b0b0', fontSize: '1.5rem' }}><i className="bi bi-youtube"></i></a>
            </div>
          </div>
        </div>
        <hr style={{ backgroundColor: '#4a4a4a' }} />
        <div className="text-center" style={{ color: '#b0b0b0' }}>
          <small>&copy; 2026 FSC NGO Portal. All rights reserved.</small>
        </div>
      </div>
    </footer>
  )
}

export default Footer
