'use client'

import { createContext, useState, useContext, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { login as apiLogin, register as apiRegister, getMe, logout as apiLogout } from '@/services/auth'
import toast from 'react-hot-toast'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)
  const router = useRouter()

  const checkUser = useCallback(async () => {
    const token = Cookies.get('token')
    
    if (!token) {
      setUser(null)
      setLoading(false)
      setInitialized(true)
      return
    }

    try {
      const userData = await getMe()
      
      // Check if we got valid user data
      if (userData && (userData._id || userData.id)) {
        setUser(userData)
      } else {
        // Invalid user data, clear token
        Cookies.remove('token', { path: '/' })
        setUser(null)
      }
    } catch (error) {
      console.error('Check user error:', error)
      
      // Only clear token if unauthorized
      if (error.message === 'unauthorized' || error.response?.status === 401) {
        Cookies.remove('token', { path: '/' })
        setUser(null)
      }
    } finally {
      setLoading(false)
      setInitialized(true)
    }
  }, [])

  useEffect(() => {
    checkUser()
    
    // Set up periodic token check (every 5 minutes)
    const interval = setInterval(checkUser, 5 * 60 * 1000)
    
    return () => clearInterval(interval)
  }, [checkUser])

  const login = async (email, password) => {
    try {
      const response = await apiLogin(email, password)
      
      // Handle different response structures
      let token, userData
      
      if (response.token) {
        token = response.token
        userData = response.user || response
      } else if (response.data?.token) {
        token = response.data.token
        userData = response.data.user || response.data
      } else if (response.success && response.data) {
        token = response.data.token
        userData = response.data.user || response.data
      } else {
        throw new Error('Invalid response from server')
      }
      
      // Remove token from user data if present
      if (userData && userData.token) {
        delete userData.token
      }
      
      // Set cookie with proper options
      Cookies.set('token', token, { 
        expires: 7,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax', // Changed from 'strict' to 'lax' for better compatibility
        path: '/'
      })
      
      setUser(userData)
      toast.success('Login successful!')
      
      // Small delay to ensure cookie is set
      setTimeout(() => {
        router.push('/dashboard')
      }, 100)
      
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Login failed'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const register = async (userData) => {
    try {
      const response = await apiRegister(userData)
      
      let token, user
      
      if (response.token) {
        token = response.token
        user = response.user || response
      } else if (response.data?.token) {
        token = response.data.token
        user = response.data.user || response.data
      } else if (response.success && response.data) {
        token = response.data.token
        user = response.data.user || response.data
      } else {
        throw new Error('Invalid response from server')
      }
      
      if (user && user.token) {
        delete user.token
      }
      
      Cookies.set('token', token, { 
        expires: 7,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
      })
      
      setUser(user)
      toast.success('Registration successful!')
      
      setTimeout(() => {
        router.push('/dashboard')
      }, 100)
      
      return { success: true }
    } catch (error) {
      console.error('Registration error:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const logout = async () => {
    try {
      // Call logout API
      await apiLogout().catch(() => {})
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      // Clear all cookies
      Cookies.remove('token', { path: '/' })
      Cookies.remove('token', { path: '/', domain: window.location.hostname })
      
      setUser(null)
      toast.success('Logged out successfully')
      router.push('/login')
    }
  }

  // Don't render children until initialized
  if (!initialized && loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      checkUser,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  )
}