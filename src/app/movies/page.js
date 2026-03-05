'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getMovies } from '@/services/movies'
import { getCategories } from '@/services/categories'
import MovieTable from '@/components/movies/MovieTable'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { FiPlus, FiFilter } from 'react-icons/fi'

export default function MoviesPage() {
  const [movies, setMovies] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    status: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [stats, setStats] = useState({
    totalMovies: 0,
    activeMovies: 0,
    inactiveMovies: 0
  })
  const router = useRouter()

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchMovies()
  }, [pagination.page, filters])

  const fetchCategories = async () => {
    try {
      const response = await getCategories()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchMovies = async () => {
    setLoading(true)
    try {
      const response = await getMovies({ 
        page: pagination.page, 
        limit: pagination.limit,
        ...filters
      })
      
      // Handle the response structure correctly
      setMovies(response.data?.movies || [])
      setStats(response.data?.stats || {
        totalMovies: 0,
        activeMovies: 0,
        inactiveMovies: 0
      })
      setPagination(response.pagination || {
        page: 1,
        limit: 10,
        total: response.data?.movies?.length || 0,
        pages: 1
      })
    } catch (error) {
      console.error('Error fetching movies:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
    setPagination({ ...pagination, page: 1 })
  }

  const clearFilters = () => {
    setFilters({
      category: '',
      status: ''
    })
  }

  if (loading && movies.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Movies</h1>
        <Button
          variant="primary"
          onClick={() => router.push('/movies/create')}
        >
          <FiPlus className="w-4 h-4 mr-2" />
          Add Movie
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <p className="text-gray-400 text-sm">Total Movies</p>
          <p className="text-2xl font-bold text-white">{stats.totalMovies}</p>
        </Card>
        <Card>
          <p className="text-gray-400 text-sm">Active Movies</p>
          <p className="text-2xl font-bold text-green-500">{stats.activeMovies}</p>
        </Card>
        <Card>
          <p className="text-gray-400 text-sm">Inactive Movies</p>
          <p className="text-2xl font-bold text-gray-400">{stats.inactiveMovies}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-center space-x-4 mb-4">
          <FiFilter className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-white">Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Category
            </label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Status
            </label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={clearFilters}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Movies Table */}
      <Card>
        <MovieTable 
          movies={movies} 
          onDelete={fetchMovies}
        />
      </Card>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-gray-400">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total} results
          </p>
          <div className="flex space-x-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page === 1}
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page === pagination.pages}
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}