import axios from 'axios'
import { deleteCookie, getCookie, setCookie } from 'cookies-next'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // Increased timeout
  withCredentials: true, // Important for cookies
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = getCookie('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        hasToken: !!token,
      })
    }
    
    return config
  },
  (error) => {
    console.error('Request interceptor error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
      })
    }
    
    // Check for new token
    const newToken = response.headers['x-new-token']
    if (newToken) {
      setCookie('token', newToken, { 
        expires: 7,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
      })
    }
    
    return response
  },
  (error) => {
    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout')
      return Promise.reject(new Error('Request timeout. Please try again.'))
    }
    
    // Handle response errors
    if (error.response) {
      console.error('❌ API Error:', {
        status: error.response.status,
        url: error.response.config?.url,
        data: error.response.data
      })
      
      // Handle 401 Unauthorized
      if (error.response.status === 401) {
        const errorMessage = error.response.data?.message?.toLowerCase() || ''
        
        // Only redirect if not already on login page and it's a token issue
        if ((errorMessage.includes('expired') || errorMessage.includes('invalid token')) && 
            typeof window !== 'undefined' && 
            !window.location.pathname.includes('/login')) {
          
          deleteCookie('token', { path: '/' })
          
          // Store current path for redirect after login
          const currentPath = window.location.pathname
          if (currentPath !== '/login') {
            window.location.href = `/login?callbackUrl=${encodeURIComponent(currentPath)}`
          }
        }
      }
      
      // Handle 500 errors
      if (error.response.status >= 500) {
        return Promise.reject(new Error('Server error. Please try again later.'))
      }
    } else if (error.request) {
      // Network error
      console.error('Network error:', error.request)
      return Promise.reject(new Error('Network error. Please check your connection.'))
    }
    
    return Promise.reject(error)
  }
)

export default api