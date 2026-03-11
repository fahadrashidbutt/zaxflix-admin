import api from './api'

export const getAllCategories = async () => {
  try {
    // First, get the first page with a high limit to see total count
    const firstPageResponse = await getCategories({ page: 1, limit: 100 })
    
    // If there's pagination and more pages, fetch all
    if (firstPageResponse.pagination && firstPageResponse.pagination.pages > 1) {
      const totalPages = firstPageResponse.pagination.pages
      let allCategories = [...(firstPageResponse.data || [])]
      
      // Fetch remaining pages
      for (let page = 2; page <= totalPages; page++) {
        const pageResponse = await getCategories({ page, limit: 100 })
        if (pageResponse.data && Array.isArray(pageResponse.data)) {
          allCategories = [...allCategories, ...pageResponse.data]
        }
      }
      
      return {
        data: allCategories,
        pagination: {
          total: allCategories.length,
          pages: 1,
          page: 1,
          limit: allCategories.length
        }
      }
    }
    
    // If only one page, return as is
    return firstPageResponse
  } catch (error) {
    console.error('Error fetching all categories:', error)
    throw error
  }
}

// Keep your existing functions as they are
export const getCategories = async (params = {}) => {
  try {
    const response = await api.get('/categories', { params })
    return response.data
  } catch (error) {
    console.error('Get categories error:', error)
    throw error
  }
}

export const getCategoryById = async (id) => {
  try {
    const response = await api.get(`/categories/${id}`)
    return response.data.data
  } catch (error) {
    console.error('Get category by id error:', error)
    throw error
  }
}

export const createCategory = async (data) => {
  try {
    console.log('createCategory - sending data:', data) // Debug log
    
    const response = await api.post('/categories', data)
    
    console.log('createCategory - response:', response.data) // Debug log
    
    return response.data.data
  } catch (error) {
    console.error('Create category error:', error)
    throw error
  }
}

export const updateCategory = async (id, data) => {
  try {
    console.log('updateCategory - sending data:', data) // Debug log
    
    const response = await api.put(`/categories/${id}`, data)
    
    console.log('updateCategory - response:', response.data) // Debug log
    
    return response.data.data
  } catch (error) {
    console.error('Update category error:', error)
    throw error
  }
}

export const deleteCategory = async (id) => {
  try {
    const response = await api.delete(`/categories/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete category error:', error)
    throw error
  }
}