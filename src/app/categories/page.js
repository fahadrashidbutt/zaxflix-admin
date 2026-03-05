'use client'

import { useCategories } from '@/hooks/useCategories'
import CategoryTable from '@/components/categories/CategoryTable'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { FiPlus } from 'react-icons/fi'
import { useRouter } from 'next/navigation'

export default function CategoriesPage() {
  const { 
    categories, 
    loading, 
    pagination, 
    goToPage,
    refresh 
  } = useCategories()
  const router = useRouter()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Categories</h1>
        <Button
          variant="primary"
          onClick={() => router.push('/categories/create')}
        >
          <FiPlus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      <Card>
        {categories.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">No categories found</p>
            <Button
              variant="primary"
              className="mt-4"
              onClick={() => router.push('/categories/create')}
            >
              Create your first category
            </Button>
          </div>
        ) : (
          <CategoryTable 
            categories={categories} 
            onDelete={refresh}
          />
        )}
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
              onClick={() => goToPage(pagination.page - 1)}
            >
              Previous
            </Button>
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
    </div>
  )
}