import React, { useState, useEffect, createContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Toast from './components/Toast'
import ChatWidget from './components/ChatWidget'
import { LanguageProvider } from './i18n/LanguageContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Articles from './pages/Articles'
import ArticleDetail from './pages/ArticleDetail'
import Programs from './pages/Programs'
import ProgramDetail from './pages/ProgramDetail'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import Gallery from './pages/Gallery'
import Donate from './pages/Donate'
import Contact from './pages/Contact'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Chat from './pages/Chat'
import AdminUsers from './pages/admin/Users'
import AdminArticles from './pages/admin/Articles'
import AdminPrograms from './pages/admin/Programs'
import AdminEvents from './pages/admin/Events'
import AdminDonations from './pages/admin/Donations'
import AdminDashboard from './pages/admin/Dashboard'
import AdminCategories from './pages/admin/Categories'
import AdminSMS from './pages/admin/SMS'
import VerifyEmail from './pages/VerifyEmail'
import VerifyEmailRequest from './pages/VerifyEmailRequest'
import api from './services/api'
import socketService from './services/socket'

export const AuthContext = createContext()
export const ToastContext = createContext()
export const ThemeContext = createContext()

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [toasts, setToasts] = useState([])
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }

    const savedTheme = localStorage.getItem('darkMode')
    if (savedTheme === 'true') setDarkMode(true)

    socketService.connect()

    return () => {
      socketService.disconnect()
    }
  }, [])

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode')
    } else {
      document.body.classList.remove('dark-mode')
    }
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  const showToast = (message, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  const login = (userData, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    showToast('Login successful!', 'success')
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    showToast('Logged out successfully', 'info')
  }

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <HelmetProvider>
      <LanguageProvider>
        <AuthContext.Provider value={{ user, login, logout, setUser: (data) => {
        if (data) {
          localStorage.setItem('user', JSON.stringify(data))
        }
        setUser(data)
      } }}>
          <ToastContext.Provider value={{ showToast }}>
            <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
              <BrowserRouter>
                <div className="d-flex flex-column min-vh-100">
                  <Navbar />
                  <main className="flex-grow-1">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
                      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      <Route path="/verify-email" element={<VerifyEmail />} />
                      <Route path="/verify-email-request" element={user ? <Navigate to="/dashboard" /> : <VerifyEmailRequest />} />
                      <Route path="/articles" element={<Articles />} />
                      <Route path="/articles/:slug" element={<ArticleDetail />} />
                      <Route path="/programs" element={<Programs />} />
                      <Route path="/programs/:slug" element={<ProgramDetail />} />
                      <Route path="/events" element={<Events />} />
                      <Route path="/events/:slug" element={<EventDetail />} />
                      <Route path="/gallery" element={<Gallery />} />
                      <Route path="/donate" element={<Donate />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
                      <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
                      <Route path="/chat" element={user ? <Chat /> : <Navigate to="/login" />} />
                      <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/users" element={user?.role === 'admin' ? <AdminUsers /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/articles" element={user?.role === 'admin' || user?.role === 'editor' ? <AdminArticles /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/programs" element={user?.role === 'admin' || user?.role === 'editor' ? <AdminPrograms /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/events" element={user?.role === 'admin' || user?.role === 'editor' ? <AdminEvents /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/donations" element={user?.role === 'admin' ? <AdminDonations /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/categories" element={user?.role === 'admin' || user?.role === 'editor' ? <AdminCategories /> : <Navigate to="/dashboard" />} />
                      <Route path="/admin/sms" element={user?.role === 'admin' ? <AdminSMS /> : <Navigate to="/dashboard" />} />
                      <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
                <Toast toasts={toasts} />
                {user && <ChatWidget />}
              </BrowserRouter>
            </ThemeContext.Provider>
          </ToastContext.Provider>
        </AuthContext.Provider>
      </LanguageProvider>
    </HelmetProvider>
  )
}

export default App
