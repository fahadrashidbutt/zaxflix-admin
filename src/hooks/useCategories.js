import { useState, useEffect, useCallback } from 'react'
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/services/categories'
import toast from 'react-hot-toast'

export const useCategories = (initialFilters = {}) => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  })
  const [filters, setFilters] = useState(initialFilters)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      console.log('Fetching categories with params:', {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      })

      // getCategories returns full API response: { success, message, data: [...], pagination }
      const response = await getCategories({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      })

      console.log('Categories API Response:', response)

      // Handle different response structures
      let categoriesData = []
      let paginationData = { ...pagination }

      // response.data is the categories array
      if (response.data) {
        if (Array.isArray(response.data)) {
          categoriesData = response.data
        } else if (response.data.categories && Array.isArray(response.data.categories)) {
          categoriesData = response.data.categories
        } else if (response.data.data && Array.isArray(response.data.data)) {
          categoriesData = response.data.data
        }
      } else if (response.categories && Array.isArray(response.categories)) {
        categoriesData = response.categories
      } else if (Array.isArray(response)) {
        categoriesData = response
      }

      setCategories(categoriesData)
      console.log('Categories set:', categoriesData.length)

      // Handle pagination
      if (response.pagination) {
        paginationData = {
          page: response.pagination.page || pagination.page,
          limit: response.pagination.limit || pagination.limit,
          total: response.pagination.total || categoriesData.length,
          pages: response.pagination.pages || Math.ceil((response.pagination.total || categoriesData.length) / (response.pagination.limit || pagination.limit))
        }
        setPagination(paginationData)
        console.log('Pagination set from response:', paginationData)
      } else if (response.data?.pagination) {
        paginationData = {
          page: response.data.pagination.page || pagination.page,
          limit: response.data.pagination.limit || pagination.limit,
          total: response.data.pagination.total || categoriesData.length,
          pages: response.data.pagination.pages || Math.ceil((response.data.pagination.total || categoriesData.length) / (response.data.pagination.limit || pagination.limit))
        }
        setPagination(paginationData)
        console.log('Pagination set from response.data:', paginationData)
      } else {
        // If no pagination from API, calculate based on data length
        const total = categoriesData.length
        const pages = Math.ceil(total / pagination.limit)
        paginationData = {
          ...pagination,
          total,
          pages,
        }
        setPagination(paginationData)
        console.log('Pagination calculated:', paginationData)
      }

      // Validate pagination data
      if (paginationData.pages === 0 && categoriesData.length > 0) {
        setPagination(prev => ({
          ...prev,
          pages: 1,
          total: categoriesData.length
        }))
      }

    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch categories'
      setError(msg)
      toast.error(msg)
      console.error('Error fetching categories:', err)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, filters])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const addCategory = async (data) => {
    try {
      const newCategory = await createCategory(data)
      toast.success('Category created successfully')
      // If we're on the last page, stay there, otherwise go to first page to show new item
      if (categories.length >= pagination.limit) {
        setPagination(prev => ({ ...prev, page: 1 }))
      } else {
        await fetchCategories()
      }
      return { success: true, data: newCategory }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create category'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const editCategory = async (id, data) => {
    try {
      const updatedCategory = await updateCategory(id, data)
      toast.success('Category updated successfully')
      await fetchCategories()
      return { success: true, data: updatedCategory }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update category'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const removeCategory = async (id) => {
    try {
      await deleteCategory(id)
      toast.success('Category deleted successfully')
      
      // If after deletion the current page has no items, go to previous page
      if (categories.length === 1 && pagination.page > 1) {
        setPagination(prev => ({ ...prev, page: prev.page - 1 }))
      } else {
        await fetchCategories()
      }
      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete category'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const updateFilters = (newFilters) => {
    console.log('Updating filters:', newFilters)
    setFilters(prev => ({ ...prev, ...newFilters }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const goToPage = (page) => {
    console.log('Going to page:', page)
    if (page >= 1 && page <= pagination.pages) {
      setPagination(prev => ({ ...prev, page }))
    } else {
      console.warn('Invalid page number:', page)
    }
  }

  const setPageSize = (newLimit) => {
    console.log('Setting page size to:', newLimit)
    setPagination(prev => ({ 
      ...prev, 
      limit: newLimit, 
      page: 1 // Reset to first page when changing page size
    }))
  }

  // Helper function to get current page items
  const getCurrentPageItems = () => {
    return categories
  }

  return {
    categories,
    loading,
    error,
    pagination,
    filters,
    addCategory,
    editCategory,
    removeCategory,
    updateFilters,
    goToPage,
    setPageSize,
    refresh: fetchCategories,
    getCurrentPageItems,
  }
}