'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { getMovies } from '@/services/movies'
import { getAllCategories } from '@/services/categories'
import MovieTable from '@/components/movies/MovieTable'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { FiPlus, FiFilter, FiSearch, FiX } from 'react-icons/fi'

export default function MoviesPage() {
  const [movies, setMovies] = useState([])
  const [categories, setCategories] = useState([])
  const [filteredCategories, setFilteredCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categorySearch, setCategorySearch] = useState('')
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false)
  const categoryDropdownRef = useRef(null)
  
  const [filters, setFilters] = useState({
    category: '',
    categoryName: '',
    status: '',
    search: '' // Added search filter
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
    fetchAllCategories()
  }, [])

  useEffect(() => {
    fetchMovies()
  }, [pagination.page, filters.category, filters.status, filters.search])

  // Filter categories based on search
  useEffect(() => {
    if (categorySearch.trim() === '') {
      setFilteredCategories(categories)
    } else {
      const filtered = categories.filter(category => 
        category.name.toLowerCase().includes(categorySearch.toLowerCase())
      )
      setFilteredCategories(filtered)
    }
  }, [categorySearch, categories])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setIsCategoryDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (filters.search !== undefined) {
        setPagination({ ...pagination, page: 1 })
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [filters.search])

  const fetchAllCategories = async () => {
    setCategoriesLoading(true)
    try {
      const response = await getAllCategories()
      console.log('All Categories Response:', response)
      
      let categoriesData = []
      if (response.data && Array.isArray(response.data)) {
        categoriesData = response.data
      } else if (response.categories && Array.isArray(response.categories)) {
        categoriesData = response.categories
      } else if (Array.isArray(response)) {
        categoriesData = response
      }
      
      categoriesData.sort((a, b) => a.name.localeCompare(b.name))
      
      setCategories(categoriesData)
      setFilteredCategories(categoriesData)
      console.log('All categories loaded successfully:', categoriesData.length)
    } catch (error) {
      console.error('Error fetching all categories:', error)
      try {
        const fallbackResponse = await getCategories({ limit: 100 })
        if (fallbackResponse.data && Array.isArray(fallbackResponse.data)) {
          setCategories(fallbackResponse.data)
          setFilteredCategories(fallbackResponse.data)
        }
      } catch (fallbackError) {
        console.error('Fallback category fetch also failed:', fallbackError)
      }
    } finally {
      setCategoriesLoading(false)
    }
  }

  const fetchMovies = async () => {
    setLoading(true)
    try {
      const response = await getMovies({ 
        page: pagination.page, 
        limit: pagination.limit,
        category: filters.category,
        status: filters.status,
        search: filters.search || undefined
      })
      
      console.log('Movies API Response:', response)
      
      let moviesData = []
      let statsData = {
        totalMovies: 0,
        activeMovies: 0,
        inactiveMovies: 0
      }
      let paginationData = {
        page: 1,
        limit: 10,
        total: 0,
        pages: 1
      }

      if (response.data) {
        if (response.data.movies && Array.isArray(response.data.movies)) {
          moviesData = response.data.movies
        } else if (Array.isArray(response.data)) {
          moviesData = response.data
        }
        
        statsData = response.data.stats || statsData
      } else if (response.movies && Array.isArray(response.movies)) {
        moviesData = response.movies
        statsData = response.stats || statsData
      }
      
      setMovies(moviesData)
      setStats(statsData)
      
      if (response.pagination) {
        paginationData = response.pagination
      } else if (response.data && response.data.pagination) {
        paginationData = response.data.pagination
      }
      setPagination(paginationData)
      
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

  const handleSearchChange = (e) => {
    setFilters({
      ...filters,
      search: e.target.value
    })
  }

  const handleCategorySelect = (categoryId, categoryName) => {
    setFilters({
      ...filters,
      category: categoryId,
      categoryName: categoryName
    })
    setCategorySearch('')
    setIsCategoryDropdownOpen(false)
    setPagination({ ...pagination, page: 1 })
  }

  const clearCategoryFilter = () => {
    setFilters({
      ...filters,
      category: '',
      categoryName: ''
    })
    setCategorySearch('')
  }

  const clearSearch = () => {
    setFilters({
      ...filters,
      search: ''
    })
  }

  const clearFilters = () => {
    setFilters({
      category: '',
      categoryName: '',
      status: '',
      search: ''
    })
    setCategorySearch('')
  }

  const getSelectedCategoryName = () => {
    if (filters.categoryName) return filters.categoryName
    if (filters.category) {
      const selected = categories.find(c => c._id === filters.category || c.id === filters.category)
      return selected ? selected.name : 'Select Category'
    }
    return 'Select Category'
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
          {(filters.category || filters.status || filters.search) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-sm text-gray-400 hover:text-white"
            >
              Clear All Filters
            </Button>
          )}
        </div>
        
        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search movies by title..."
              value={filters.search || ''}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-10 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white placeholder-gray-500"
            />
            {filters.search && (
              <FiX
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer w-5 h-5"
                onClick={clearSearch}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category Filter with Search */}
          <div className="relative" ref={categoryDropdownRef}>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Category
            </label>
            <div
              onClick={() => !categoriesLoading && setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
              className={`w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white cursor-pointer flex items-center justify-between ${categoriesLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span className={filters.category ? 'text-white' : 'text-gray-500'}>
                {filters.category ? getSelectedCategoryName() : 'All Categories'}
              </span>
              <div className="flex items-center space-x-2">
                {filters.category && (
                  <FiX
                    className="w-4 h-4 text-gray-400 hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation()
                      clearCategoryFilter()
                    }}
                  />
                )}
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            
            {/* Category Dropdown */}
            {isCategoryDropdownOpen && !categoriesLoading && (
              <div className="absolute z-10 w-full mt-1 bg-dark-200 border border-dark-300 rounded-lg shadow-lg">
                <div className="p-2 border-b border-dark-300">
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search categories..."
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-dark-100 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white text-sm"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
                
                <div className="max-h-60 overflow-y-auto">
                  <div
                    onClick={() => handleCategorySelect('', '')}
                    className={`px-4 py-2 cursor-pointer hover:bg-dark-100 ${!filters.category ? 'bg-primary-600 bg-opacity-20 text-primary-500' : 'text-gray-300'}`}
                  >
                    All Categories
                  </div>
                  
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map((category) => (
                      <div
                        key={category._id || category.id}
                        onClick={() => handleCategorySelect(category._id || category.id, category.name)}
                        className={`px-4 py-2 cursor-pointer hover:bg-dark-100 ${filters.category === (category._id || category.id) ? 'bg-primary-600 bg-opacity-20 text-primary-500' : 'text-gray-300'}`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{category.name}</span>
                          {category.movieCount !== undefined && (
                            <span className="text-xs text-gray-500">({category.movieCount} movies)</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-gray-500 text-center">
                      No categories found
                    </div>
                  )}
                </div>
                
                <div className="px-4 py-2 border-t border-dark-300 text-xs text-gray-500">
                  Showing {filteredCategories.length} of {categories.length} categories
                </div>
              </div>
            )}
            
            {categoriesLoading && (
              <div className="absolute z-10 w-full mt-1 bg-dark-200 border border-dark-300 rounded-lg p-4 text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-primary-600"></div>
                <p className="text-gray-400 text-sm mt-2">Loading all categories...</p>
              </div>
            )}
          </div>

          {/* Status Filter */}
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
        </div>

        {/* Active Filters Display */}
        {(filters.category || filters.status || filters.search) && (
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-sm text-gray-400 mr-2">Active filters:</span>
            {filters.search && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-600 bg-opacity-20 text-primary-500 border border-primary-600 border-opacity-30">
                Search: "{filters.search}"
                <FiX
                  className="ml-2 w-3 h-3 cursor-pointer hover:text-white"
                  onClick={clearSearch}
                />
              </span>
            )}
            {filters.category && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-600 bg-opacity-20 text-primary-500 border border-primary-600 border-opacity-30">
                Category: {getSelectedCategoryName()}
                <FiX
                  className="ml-2 w-3 h-3 cursor-pointer hover:text-white"
                  onClick={clearCategoryFilter}
                />
              </span>
            )}
            {filters.status && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-600 bg-opacity-20 text-primary-500 border border-primary-600 border-opacity-30">
                Status: {filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}
                <FiX
                  className="ml-2 w-3 h-3 cursor-pointer hover:text-white"
                  onClick={() => setFilters({ ...filters, status: '' })}
                />
              </span>
            )}
          </div>
        )}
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