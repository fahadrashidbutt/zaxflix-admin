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
      // getMovies returns full API response: { success, message, data: { movies, stats }, pagination }
      const response = await getMovies({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      })

      // response.data.movies is the movies array
      setMovies(response.data?.movies || [])

      // response.data.stats has totalMovies, activeMovies, inactiveMovies
      setStats(response.data?.stats || {
        totalMovies: 0,
        activeMovies: 0,
        inactiveMovies: 0,
      })

      // response.pagination has page/limit/total/pages
      if (response.pagination) {
        setPagination(response.pagination)
      } else {
        setPagination(prev => ({
          ...prev,
          total: response.data?.movies?.length || 0,
          pages: 1,
        }))
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch movies'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, filters])

  useEffect(() => {
    fetchMovies()
  }, [fetchMovies])

  const addMovie = async (formData) => {
    try {
      const newMovie = await createMovie(formData)
      toast.success('Movie created successfully')
      await fetchMovies()
      return { success: true, data: newMovie }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create movie'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const editMovie = async (id, formData) => {
    try {
      const updatedMovie = await updateMovie(id, formData)
      toast.success('Movie updated successfully')
      await fetchMovies()
      return { success: true, data: updatedMovie }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update movie'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const removeMovie = async (id) => {
    try {
      await deleteMovie(id)
      toast.success('Movie deleted successfully')
      await fetchMovies()
      return { success: true }
    } catch (err) {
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