// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
  },
  MOVIES: {
    BASE: '/movies',
    BY_ID: (id) => `/movies/${id}`,
    STATUS: (id) => `/movies/${id}/status`,
  },
  CATEGORIES: {
    BASE: '/categories',
    BY_ID: (id) => `/categories/${id}`,
    STATUS: (id) => `/categories/${id}/status`,
  }
}

// Status options - REMOVED 'disabled' since your backend only has 'active' and 'inactive'
export const STATUS_OPTIONS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
}

// Status labels and colors - Fixed to match your backend
export const STATUS_CONFIG = {
  active: {  // Changed from STATUS_OPTIONS.ACTIVE to string 'active'
    label: 'Active',
    color: 'success',
    badge: 'active'
  },
  inactive: {  // Changed from STATUS_OPTIONS.INACTIVE to string 'inactive'
    label: 'Inactive',
    color: 'warning',
    badge: 'inactive'
  }
}

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  LIMIT_OPTIONS: [10, 25, 50, 100]
}

// Toast messages
export const TOAST_MESSAGES = {
  SUCCESS: {
    CREATE: 'Created successfully',
    UPDATE: 'Updated successfully',
    DELETE: 'Deleted successfully',
    LOGIN: 'Login successful',
    LOGOUT: 'Logged out successfully',
    REGISTER: 'Registration successful'
  },
  ERROR: {
    FETCH: 'Failed to fetch data',
    CREATE: 'Failed to create',
    UPDATE: 'Failed to update',
    DELETE: 'Failed to delete',
    LOGIN: 'Login failed',
    NETWORK: 'Network error. Please check your connection.'
  }
}

// Validation rules
export const VALIDATION = {
  USERNAME_MIN_LENGTH: 3,
  PASSWORD_MIN_LENGTH: 6,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
}

// Local storage keys - FIXED: Cookies are used instead of localStorage for token
export const STORAGE_KEYS = {
  TOKEN: 'token',  // This is stored in cookies, not localStorage
  USER: 'user',    // You might want to store user data
  THEME: 'theme'
}

// Routes
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  MOVIES: '/movies',
  MOVIES_CREATE: '/movies/create',
  CATEGORIES: '/categories',
  CATEGORIES_CREATE: '/categories/create',
  SETTINGS: '/settings'
}