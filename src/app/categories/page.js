'use client'

import { useState } from 'react'
import { useCategories } from '@/hooks/useCategories'
import CategoryTable from '@/components/categories/CategoryTable'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { FiPlus, FiRefreshCw } from 'react-icons/fi'
import { useRouter } from 'next/navigation'

export default function CategoriesPage() {
  const { 
    categories, 
    loading, 
    error,
    pagination, 
    goToPage,
    setPageSize,
    refresh 
  } = useCategories()
  const router = useRouter()
  const [pageSize, setLocalPageSize] = useState(10)

  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value)
    setLocalPageSize(newSize)
    setPageSize(newSize)
  }

  const handleRefresh = () => {
    refresh()
  }

  if (loading && categories.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error && categories.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="text-center p-8">
          <p className="text-red-500 mb-4">Error: {error}</p>
          <Button variant="primary" onClick={handleRefresh}>
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Categories</h1>
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="text-gray-400"
          >
            <FiRefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="primary"
            onClick={() => router.push('/categories/create')}
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        </div>
      </div>

      <Card>
        {categories.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No categories found</p>
            <Button
              variant="primary"
              onClick={() => router.push('/categories/create')}
            >
              Create your first category
            </Button>
          </div>
        ) : (
          <>
            {/* Results info and page size selector */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
              <p className="text-gray-400 text-sm">
                Showing {categories.length} of {pagination.total} categories
                {pagination.pages > 1 && ` (Page ${pagination.page} of ${pagination.pages})`}
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-400">Show:</label>
                  <select
                    value={pageSize}
                    onChange={handlePageSizeChange}
                    className="px-2 py-1 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white text-sm"
                  >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>
              </div>
            </div>

            <CategoryTable 
              categories={categories} 
              onDelete={refresh}
            />
          </>
        )}
      </Card>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-400 text-sm order-2 sm:order-1">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total} results
          </p>
          
          <div className="flex items-center space-x-2 order-1 sm:order-2">
            {/* Previous button */}
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page === 1}
              onClick={() => goToPage(pagination.page - 1)}
            >
              Previous
            </Button>
            
            {/* Page numbers */}
            <div className="flex space-x-1">
              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                let pageNum;
                if (pagination.pages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= pagination.pages - 2) {
                  pageNum = pagination.pages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      pagination.page === pageNum
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-200 text-gray-400 hover:bg-dark-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            {/* Next button */}
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page === pagination.pages}
              onClick={() => goToPage(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Loading overlay for subsequent loads */}
      {loading && categories.length > 0 && (
        <div className="fixed bottom-4 right-4">
          <div className="bg-primary-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
            <span className="text-sm">Loading...</span>
          </div>
        </div>
      )}
    </div>
  )
}