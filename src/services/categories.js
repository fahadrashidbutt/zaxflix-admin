import api from './api'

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