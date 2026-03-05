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
      // getCategories returns full API response: { success, message, data: [...], pagination }
      const response = await getCategories({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      })

      // response.data is the categories array
      setCategories(response.data || [])

      // response.pagination has page/limit/total/pages
      if (response.pagination) {
        setPagination(response.pagination)
      } else {
        setPagination(prev => ({
          ...prev,
          total: response.data?.length || 0,
          pages: 1,
        }))
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch categories'
      setError(msg)
      toast.error(msg)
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
      await fetchCategories()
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
      await fetchCategories()
      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete category'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const goToPage = (page) => {
    setPagination(prev => ({ ...prev, page }))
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
    refresh: fetchCategories,
  }
}