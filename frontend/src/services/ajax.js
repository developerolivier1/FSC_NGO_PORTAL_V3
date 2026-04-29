// AJAX Service - Unified API handler with error handling
import axios from 'axios'

const ajax = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
ajax.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// Response interceptor
ajax.interceptors.response.use(
  response => response,
  error => {
    const { response } = error
    
    // Handle different error scenarios
    if (response) {
      switch (response.status) {
        case 401:
          // Unauthorized - redirect to login
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          if (window.location.pathname !== '/login') {
            window.location.href = '/login'
          }
          break
        case 403:
          // Forbidden
          return Promise.reject(new Error(response.data?.message || 'Access denied'))
        case 404:
          // Not found
          return Promise.reject(new Error(response.data?.message || 'Resource not found'))
        case 422:
          // Validation error
          return Promise.reject(new Error(response.data?.message || 'Validation failed'))
        case 429:
          // Rate limited
          return Promise.reject(new Error(response.data?.message || 'Too many requests. Please try again later.'))
        case 500:
          // Server error
          return Promise.reject(new Error(response.data?.message || 'Server error. Please try again later.'))
        default:
          return Promise.reject(new Error(response.data?.message || 'An error occurred'))
      }
    }
    
    // Network error
    if (!response) {
      return Promise.reject(new Error('Network error. Please check your connection.'))
    }
    
    return Promise.reject(error)
  }
)

// CRUD wrapper functions
const crud = {
  // GET - Read
  async get(url, params = {}) {
    try {
      const response = await ajax.get(url, { params })
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message)
    }
  },

  // POST - Create
  async post(url, data = {}) {
    try {
      const response = await ajax.post(url, data)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message)
    }
  },

  // PUT - Update
  async put(url, data = {}) {
    try {
      const response = await ajax.put(url, data)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message)
    }
  },

  // PATCH - Partial Update
  async patch(url, data = {}) {
    try {
      const response = await ajax.patch(url, data)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message)
    }
  },

  // DELETE - Delete
  async delete(url) {
    try {
      const response = await ajax.delete(url)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message)
    }
  },

  // POST with FormData (for file uploads)
  async upload(url, formData) {
    try {
      const response = await ajax.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message)
    }
  }
}

export { ajax, crud }
export default ajax