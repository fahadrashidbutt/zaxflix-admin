'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Button from '@/components/ui/Button'
import { createMovie, updateMovie, getMovieById } from '@/services/movies'
import { getCategories } from '@/services/categories'
import toast from 'react-hot-toast'

const MovieForm = ({ movieId }) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [thumbnailPreview, setThumbnailPreview] = useState(null)
  const [thumbnailFile, setThumbnailFile] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      movieLink: '',
      category: '',
      status: 'active',
    },
  })

  useEffect(() => {
    fetchCategories()
    if (movieId) {
      fetchMovie()
    }
  }, [movieId])

  const fetchCategories = async () => {
    try {
      const response = await getCategories({ limit: 100 })
      setCategories(response.data || [])
    } catch (error) {
      toast.error('Failed to load categories')
    }
  }

  const fetchMovie = async () => {
    try {
      const data = await getMovieById(movieId)
      reset({
        movieLink: data.movieLink || '',
        category: data.category?._id || data.category || '',
        status: data.status || 'active',
      })
      if (data.thumbnail?.url) {
        setThumbnailPreview(data.thumbnail.url)
      }
    } catch (error) {
      toast.error('Failed to load movie')
    }
  }

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setThumbnailPreview(URL.createObjectURL(file))
      setThumbnailFile(file)
    }
  }

  const onSubmit = async (data) => {
    // Validate thumbnail on create
    if (!movieId && !thumbnailFile) {
      toast.error('Thumbnail is required')
      return
    }

    setLoading(true)

    const formData = new FormData()
    // FIX: trim and append movieLink — always send it even if empty
    formData.append('movieLink', data.movieLink?.trim() || '')
    formData.append('category', data.category)
    formData.append('status', data.status)

    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile)
    }

    try {
      if (movieId) {
        await updateMovie(movieId, formData)
        toast.success('Movie updated successfully')
      } else {
        await createMovie(formData)
        toast.success('Movie created successfully')
      }
      router.push('/movies')
      router.refresh()
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Operation failed'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (loading && movieId) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

      {/* Movie Link — plain <input> to avoid custom Input ref-forwarding issues */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Movie Link
        </label>
        <input
          {...register('movieLink')}
          type="text"
          placeholder="Enter movie URL"
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white placeholder-gray-500"
        />
        {errors.movieLink && (
          <p className="mt-1 text-sm text-red-400">{errors.movieLink.message}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Category <span className="text-red-400">*</span>
        </label>
        <select
          {...register('category', { required: 'Category is required' })}
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white"
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name || '(Unnamed)'}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-sm text-red-400">{errors.category.message}</p>
        )}
      </div>

      {/* Thumbnail */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Thumbnail {!movieId && <span className="text-red-400">*</span>}
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleThumbnailChange}
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white"
        />
        {thumbnailPreview && (
          <div className="mt-2">
            <img
              src={thumbnailPreview}
              alt="Thumbnail preview"
              className="w-32 h-18 object-cover rounded"
            />
          </div>
        )}
      </div>

      {/* Status */}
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

      {/* Actions */}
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
          {movieId ? 'Update' : 'Create'} Movie
        </Button>
      </div>
    </form>
  )
}

export default MovieForm
