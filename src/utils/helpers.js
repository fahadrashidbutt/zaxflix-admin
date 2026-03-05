import { format, formatDistanceToNow } from 'date-fns'

// Format date
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return 'N/A'
  try {
    return format(new Date(date), formatStr)
  } catch {
    return 'Invalid date'
  }
}

// Format relative time
export const formatRelativeTime = (date) => {
  if (!date) return 'N/A'
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return 'Invalid date'
  }
}

// Truncate text
export const truncateText = (text, length = 50) => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

// Generate slug from text
export const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate file type
export const isValidFileType = (file, allowedTypes) => {
  return allowedTypes.includes(file.type)
}

// Validate file size
export const isValidFileSize = (file, maxSize) => {
  return file.size <= maxSize
}

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Deep clone object
export const deepClone = (obj) => {
  try {
    return JSON.parse(JSON.stringify(obj))
  } catch {
    return obj
  }
}

// Get nested object value safely
export const getNestedValue = (obj, path, defaultValue = null) => {
  try {
    return path.split('.').reduce((current, key) => current[key], obj) || defaultValue
  } catch {
    return defaultValue
  }
}

// Group array by key
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const groupKey = item[key]
    if (!result[groupKey]) {
      result[groupKey] = []
    }
    result[groupKey].push(item)
    return result
  }, {})
}

// Sort array by key
export const sortBy = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1
    }
    return a[key] < b[key] ? 1 : -1
  })
}

// Filter array by search term
export const filterBySearch = (array, searchTerm, keys = []) => {
  if (!searchTerm) return array
  const term = searchTerm.toLowerCase()
  return array.filter(item => {
    return keys.some(key => {
      const value = getNestedValue(item, key, '')
      return String(value).toLowerCase().includes(term)
    })
  })
}

// Parse query params
export const parseQueryParams = (params) => {
  return Object.keys(params)
    .filter(key => params[key] !== '' && params[key] !== null && params[key] !== undefined)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')
}

// Build URL with query params
export const buildUrl = (baseUrl, params) => {
  const queryString = parseQueryParams(params)
  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

// Handle API error
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error
    return {
      message: error.response.data?.message || 'Server error',
      status: error.response.status,
      data: error.response.data
    }
  } else if (error.request) {
    // Request made but no response
    return {
      message: 'Network error. Please check your connection.',
      status: 0
    }
  } else {
    // Something else happened
    return {
      message: error.message || 'An error occurred',
      status: 500
    }
  }
}

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    active: 'success',
    inactive: 'warning',
    disabled: 'danger',
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return colors[status] || 'default'
}

// Get status badge variant
export const getStatusBadgeVariant = (status) => {
  const variants = {
    active: 'active',
    inactive: 'inactive',
    disabled: 'inactive',
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return variants[status] || 'default'
}