import { useState, useEffect, useCallback } from 'react'
import { getMovies, createMovie, updateMovie, deleteMovie } from '@/services/movies'
import toast from 'react-hot-toast'

export const useMovies = (initialFilters = {}) => {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState({
    totalMovies: 0,
    activeMovies: 0,
    inactiveMovies: 0,
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  })
  const [filters, setFilters] = useState(initialFilters)

  const fetchMovies = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getMovies({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      })

      console.log('Fetch movies response:', response)

      if (response.data) {
        setMovies(response.data?.movies || [])
        setStats(response.data?.stats || {
          totalMovies: 0,
          activeMovies: 0,
          inactiveMovies: 0,
        })
      } else if (response.movies) {
        setMovies(response.movies || [])
        setStats(response.stats || {
          totalMovies: 0,
          activeMovies: 0,
          inactiveMovies: 0,
        })
      } else if (Array.isArray(response)) {
        setMovies(response)
      }

      if (response.pagination) {
        setPagination(response.pagination)
      } else if (response.data?.pagination) {
        setPagination(response.data.pagination)
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch movies'
      setError(msg)
      toast.error(msg)
      console.error('Fetch movies error:', err)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, filters])

  useEffect(() => {
    fetchMovies()
  }, [fetchMovies])

  const addMovie = async (formData) => {
    try {
      // Log what's in the FormData before sending
      console.log('========== ADD MOVIE HOOK ==========');
      console.log('FormData received in hook:');
      for (let pair of formData.entries()) {
        console.log(`${pair[0]}: ${pair[1]}`);
      }
      console.log('=====================================');

      // Check if title exists in FormData
      const title = formData.get('title')
      if (!title) {
        console.error('CRITICAL: Title is missing from FormData in hook!');
        toast.error('Title is missing from form data')
        return { success: false, error: 'Title is missing' }
      }

      const response = await createMovie(formData)
      console.log('Add movie response:', response)
      
      if (response?.success) {
        toast.success('Movie created successfully')
        await fetchMovies()
        return { success: true, data: response.data }
      } else {
        const errorMsg = response?.message || 'Failed to create movie'
        toast.error(errorMsg)
        return { success: false, error: errorMsg }
      }
    } catch (err) {
      console.error('Add movie error:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create movie'
      
      if (err.response?.data?.errors) {
        err.response.data.errors.forEach(error => {
          toast.error(`${error.field}: ${error.message}`)
        })
      } else {
        toast.error(errorMessage)
      }
      
      return { success: false, error: errorMessage }
    }
  }

  const editMovie = async (id, formData) => {
    try {
      // Log what's in the FormData before sending
      console.log('========== EDIT MOVIE HOOK ==========');
      console.log('FormData received in hook:');
      for (let pair of formData.entries()) {
        console.log(`${pair[0]}: ${pair[1]}`);
      }
      console.log('======================================');

      // Check if title exists in FormData
      const title = formData.get('title')
      if (!title) {
        console.error('CRITICAL: Title is missing from FormData in hook!');
        toast.error('Title is missing from form data')
        return { success: false, error: 'Title is missing' }
      }

      const response = await updateMovie(id, formData)
      console.log('Edit movie response:', response)
      
      if (response?.success) {
        toast.success('Movie updated successfully')
        await fetchMovies()
        return { success: true, data: response.data }
      } else {
        const errorMsg = response?.message || 'Failed to update movie'
        toast.error(errorMsg)
        return { success: false, error: errorMsg }
      }
    } catch (err) {
      console.error('Edit movie error:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update movie'
      
      if (err.response?.data?.errors) {
        err.response.data.errors.forEach(error => {
          toast.error(`${error.field}: ${error.message}`)
        })
      } else {
        toast.error(errorMessage)
      }
      
      return { success: false, error: errorMessage }
    }
  }

  const removeMovie = async (id) => {
    try {
      const response = await deleteMovie(id)
      
      if (response?.success) {
        toast.success('Movie deleted successfully')
        await fetchMovies()
        return { success: true }
      } else {
        const errorMsg = response?.message || 'Failed to delete movie'
        toast.error(errorMsg)
        return { success: false, error: errorMsg }
      }
    } catch (err) {
      console.error('Remove movie error:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete movie'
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
    movies,
    loading,
    error,
    stats,
    pagination,
    filters,
    addMovie,
    editMovie,
    removeMovie,
    updateFilters,
    goToPage,
    refresh: fetchMovies,
  }
}