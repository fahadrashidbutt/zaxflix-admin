'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { createCategory, updateCategory, getCategoryById } from '@/services/categories'
import toast from 'react-hot-toast'

const CategoryForm = ({ categoryId }) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    defaultValues: {
      name: '',
      status: 'active',
    },
  })

  useEffect(() => {
    if (categoryId) {
      fetchCategory()
    }
  }, [categoryId])

  const fetchCategory = async () => {
    try {
      setLoading(true)
      const data = await getCategoryById(categoryId)
      setValue('name', data.name || '')
      setValue('status', data.status || 'active')
    } catch (error) {
      console.error('Error fetching category:', error)
      toast.error('Failed to load category')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (formData) => {
    setLoading(true)
    try {
      // Build payload — send name as-is (already validated by react-hook-form)
      const payload = {
        name: formData.name.trim(),
        status: formData.status,
      }

      let response
      if (categoryId) {
        response = await updateCategory(categoryId, payload)
        toast.success('Category updated successfully')
      } else {
        response = await createCategory(payload)
        toast.success('Category created successfully')
      }

      router.push('/categories')
      router.refresh()
    } catch (error) {
      console.error('Submit error:', error)
      const message = error.response?.data?.message || error.message || 'Operation failed'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (loading && categoryId) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* 
        IMPORTANT: Using {...register('name')} directly on Input.
        If your Input component uses React.forwardRef, this works perfectly.
        If not, use the controlled pattern below with a plain <input> tag.
      */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Category Name <span className="text-red-400">*</span>
        </label>
        <input
          {...register('name', {
            required: 'Category name is required',
            validate: (value) =>
              value.trim() !== '' || 'Category name cannot be empty',
          })}
          type="text"
          placeholder="Enter category name"
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white placeholder-gray-500"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Status
        </label>
        <select
          {...register('status')}
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="flex justify-end space-x-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={loading}
        >
          {categoryId ? 'Update' : 'Create'} Category
        </Button>
      </div>
    </form>
  )
}

export default CategoryForm
