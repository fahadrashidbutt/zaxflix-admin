'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { deleteCategory } from '@/services/categories'
import toast from 'react-hot-toast'

const CategoryTable = ({ categories, onDelete }) => {
  const router = useRouter()
  const [deleteLoading, setDeleteLoading] = useState(null)

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this category?')) return

    setDeleteLoading(id)
    try {
      await deleteCategory(id)
      toast.success('Category deleted successfully')
      onDelete?.()
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to delete category'
      toast.error(message)
    } finally {
      setDeleteLoading(null)
    }
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        No categories found.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-dark-300">
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Name</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Slug</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Movies Count</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Created At</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category._id} className="border-b border-dark-300 hover:bg-dark-200">
              <td className="py-3 px-4 text-white font-medium">
                {category.name || <span className="text-gray-500 italic">Unnamed</span>}
              </td>
              <td className="py-3 px-4 text-gray-300">
                {category.slug || <span className="text-gray-500 italic">—</span>}
              </td>
              <td className="py-3 px-4 text-gray-300">{category.movieCount ?? 0}</td>
              <td className="py-3 px-4">
                <Badge variant={category.status}>
                  {category.status}
                </Badge>
              </td>
              <td className="py-3 px-4 text-gray-300">
                {category.createdAt
                  ? new Date(category.createdAt).toLocaleDateString()
                  : '—'}
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/categories/${category._id}`)}
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(category._id)}
                    isLoading={deleteLoading === category._id}
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CategoryTable
