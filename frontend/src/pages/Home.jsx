import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Card from '../components/Card'
import Loading from '../components/Loading'
import SearchBar from '../components/SearchBar'
import SEO from '../components/SEO'
import HeroSection from '../components/HeroSection'

const fallbackImages = {
  hero: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1920&q=80',
  education: 'https://images.unsplash.com/photo-1503676267288-9380e6a4d9de?w=600&q=80',
  healthcare: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d2d?w=600&q=80',
  environment: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&q=80',
  articles: [
    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&q=80',
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=600&q=80',
    'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=600&q=80'
  ]
}

const defaultPrograms = [
  { 
    id: 1,
    title: 'Education', 
    description: 'Quality Education for Children in Rural Areas. Providing schools, books, and teachers to underprivileged communities.',
    icon: 'bi-book',
    color: '#3498db',
    image: fallbackImages.education,
    goal_amount: 50000,
    raised_amount: 32500,
    slug: 'education'
  },
  { 
    id: 2,
    title: 'Healthcare', 
    description: 'Medical Care to Underserved Communities. Free health checkups, medicine, and treatment for those in need.',
    icon: 'bi-heart-pulse',
    color: '#e74c3c',
    image: fallbackImages.healthcare,
    goal_amount: 75000,
    raised_amount: 48000,
    slug: 'healthcare'
  },
  { 
    id: 3,
    title: 'Environment', 
    description: 'Protecting and Preserving Nature. Tree planting, clean water, and sustainable development programs.',
    icon: 'bi-tree',
    color: '#27ae60',
    image: fallbackImages.environment,
    goal_amount: 30000,
    raised_amount: 18500,
    slug: 'environment'
  }
]

const defaultArticles = [
  { id: 1, title: 'Welcome to FSC NGO Portal', excerpt: 'Our mission is to empower communities through sustainable development programs. Join us in making a difference.', slug: 'welcome', image: fallbackImages.articles[0] },
  { id: 2, title: 'Get Involved Today', excerpt: 'Join our volunteer programs and make a difference in your community. Every contribution counts.', slug: 'get-involved', image: fallbackImages.articles[1] },
  { id: 3, title: 'Support Our Cause', excerpt: 'Your donations help us continue our important work in education, healthcare, and environmental protection.', slug: 'support', image: fallbackImages.articles[2] }
]

function Home() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchHomeData()
  }, [])

  const fetchHomeData = async () => {
    try {
      const res = await api.get('/public/home')
      setData(res.data.data)
    } catch (err) {
      console.error('Failed to fetch home data:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading text="Loading..." / >

  // Get stats from API or use defaults
  const stats = data?.stats || {}
  const statsData = [
    { icon: 'bi-people', value: stats.total_users || 156, label: 'Volunteers', color: '#2ecc71' },
    { icon: 'bi-file-text', value: stats.total_articles || 48, label: 'Articles', color: '#3498db' },
    { icon: 'bi-heart', value: stats.total_donors || 234, label: 'Donors', color: '#e74c3c' },
    { icon: 'bi-currency-dollar', value: `$${(stats.total_raised || 125000).toLocaleString()}`, label: 'Raised', color: '#27ae60' }
  ]

  // Get programs - use API or fallback
  const programs = (data?.activePrograms?.length > 0 ? data.activePrograms : defaultPrograms).slice(0, 3)

  // Get articles - use API or fallback  
  const articles = (data?.featuredArticles?.length > 0 ? data.featuredArticles : defaultArticles).slice(0, 3)

  return (
    <div>
      <SEO 
        title="Empowering Communities, Changing Lives"
        description="Join FSC NGO Portal in creating sustainable impact through education, healthcare, and development programs."
      />
      
      {/* Hero Section */}
      <HeroSection />

      {/* Search Bar */}
      <div className="container" style={{ marginTop: '-3rem', position: 'relative', zIndex: 10 }}>
        <SearchBar />
      </div>

      {/* Error Alert */}
      {error && (
        <div className="container mt-4">
          <div className="alert alert-warning d-flex align-items-center" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            <span>Unable to load some data. Showing sample content.</span>
          </div>
        </div>
      )}

      {/* Stats Section */}
      <section className="py-5" style={{ backgroundColor: '#f8f9fa' }}>
        <div className="container">
          <div className="row g-4">
            {statsData.map((stat, index) => (
              <div className="col-6 col-lg-3" key={index}>
                <div 
                  className="card h-100 border-0 shadow-sm" 
                  style={{ borderRadius: '16px' }}
                >
                  <div className="card-body text-center py-4">
                    <div 
                      className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                      style={{ 
                        width: '60px', 
                        height: '60px', 
                        backgroundColor: `${stat.color}15`
                      }}
                    >
                      <i className={`${stat.icon} fs-3`} style={{ color: stat.color }}></i>
                    </div>
                    <h3 className="mb-1" style={{ fontWeight: 700, fontSize: '1.75rem' }}>{stat.value}</h3>
                    <p className="text-muted mb-0">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="mb-3" style={{ fontWeight: 700 }}>Our Focus Areas</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: '600px' }}>
              We work across multiple sectors to create lasting positive change in communities.
            </p>
          </div>
          
          <div className="row g-4">
            {programs.map((program, index) => (
              <div className="col-md-4" key={index}>
                <div 
                  className="card h-100 border-0 shadow-sm"
                  style={{ borderRadius: '16px', overflow: 'hidden' }}
                >
                  <img 
                    src={program.image || fallbackImages.education} 
                    alt={program.title}
                    className="card-img-top"
                    style={{ height: '160px', objectFit: 'cover' }}
                  />
                  <div className="card-body text-center py-4 px-4">
                    <div 
                      className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                      style={{ 
                        width: '60px', 
                        height: '60px', 
                        backgroundColor: `${program.color || '#2ecc71'}15`
                      }}
                    >
                      <i className={`${program.icon || 'bi-heart'} fs-4`} style={{ color: program.color || '#2ecc71' }}></i>
                    </div>
                    <h4 className="mb-3">{program.title}</h4>
                    <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
                      {program.description?.substring(0, 80) || program.desc?.substring(0, 80)}...
                    </p>
                    
                    {program.goal_amount > 0 && (
                      <div className="mb-3">
                        <div className="progress mb-2" style={{ height: '8px' }}>
                          <div 
                            className="progress-bar bg-success" 
                            role="progressbar" 
                            style={{ 
                              width: `${Math.min(((program.raised_amount || 0) / program.goal_amount) * 100, 100)}%` 
                            }}
                          />
                        </div>
                        <small className="text-muted">
                          ${(program.raised_amount || 0).toLocaleString()} of ${program.goal_amount.toLocaleString()}
                        </small>
                      </div>
                    )}
                    
                    <Link 
                      to={program.slug ? `/programs/${program.slug}` : '/programs'} 
                      className="btn btn-outline-primary btn-sm"
                      style={{ borderRadius: '8px' }}
                    >
                      Learn More
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Articles */}
      <section className="py-5" style={{ backgroundColor: '#f8f9fa' }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div>
              <h2 className="mb-2" style={{ fontWeight: 700 }}>Latest Articles</h2>
              <p className="text-muted mb-0">Stay updated with our latest news and stories</p>
            </div>
            <Link to="/articles" className="btn btn-outline-primary d-none d-md-inline-block">
              View All <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          <div className="row g-4">
            {articles.map((article, index) => (
              <div className="col-md-4" key={article.id || index}>
                <Card
                  title={article.title}
                  excerpt={article.excerpt}
                  image={article.image || fallbackImages.articles[index]}
                  link={`/articles/${article.slug}`}
                  author={article.author_name}
                  date={article.created_at}
                  likes={article.likes_count}
                />
              </div>
            ))}
          </div>

          <div className="text-center mt-4 d-md-none">
            <Link to="/articles" className="btn btn-outline-primary">
              View All Articles <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5" style={{ background: 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)' }}>
        <div className="container text-center text-white">
          <h2 className="mb-3" style={{ fontWeight: 700 }}>Support Our Mission</h2>
          <p className="mb-4 opacity-75">Your contribution can make a real difference in people's lives</p>
          <Link 
            to="/donate" 
            className="btn btn-light btn-lg px-4"
            style={{ borderRadius: '12px', fontWeight: 600 }}
          >
            <i className="bi bi-heart-fill me-2"></i>Make a Donation
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home