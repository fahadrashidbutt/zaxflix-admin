'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Button from '@/components/ui/Button'
import { getMovieById } from '@/services/movies'
import { getCategories } from '@/services/categories'
import { useMovies } from '@/hooks/useMovies'
import toast from 'react-hot-toast'

const MovieForm = ({ movieId }) => {
  const router = useRouter()
  const { addMovie, editMovie } = useMovies()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [thumbnailPreview, setThumbnailPreview] = useState(null)
  const [thumbnailFile, setThumbnailFile] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    getValues,
  } = useForm({
    defaultValues: {
      title: '',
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
      setLoading(true)
      const data = await getMovieById(movieId)
      console.log('Fetched movie data:', data)
      
      // Make sure we set all fields
      reset({
        title: data.title || '',
        movieLink: data.movieLink || '',
        category: data.category?._id || data.category || '',
        status: data.status || 'active',
      })
      
      if (data.thumbnail?.url) {
        setThumbnailPreview(data.thumbnail.url)
      }
    } catch (error) {
      toast.error('Failed to load movie')
    } finally {
      setLoading(false)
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
    console.log('========== FORM SUBMISSION ==========');
    console.log('Form data from react-hook-form:', data);
    console.log('Movie ID:', movieId);
    console.log('Title value:', data.title);
    console.log('Title type:', typeof data.title);
    console.log('Title trimmed:', data.title?.trim());
    console.log('======================================');

    // Validate title
    if (!data.title || data.title.trim() === '') {
      toast.error('Movie title is required')
      return
    }

    // Validate category
    if (!data.category) {
      toast.error('Category is required')
      return
    }

    // Validate thumbnail on create
    if (!movieId && !thumbnailFile) {
      toast.error('Thumbnail is required')
      return
    }

    setLoading(true)

    // Create FormData and append ALL fields
    const formData = new FormData()
    
    // CRITICAL: Make sure title is appended with the correct field name
    formData.append('title', data.title.trim())
    formData.append('movieLink', data.movieLink?.trim() || '')
    formData.append('category', data.category)
    formData.append('status', data.status)

    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile)
    }

    // Debug: Log ALL FormData contents before sending
    console.log('========== FORMDATA CONTENTS ==========');
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}:`, pair[1]);
    }
    console.log('=======================================');

    try {
      let result
      if (movieId) {
        console.log('Calling editMovie with ID:', movieId);
        result = await editMovie(movieId, formData)
        console.log('Edit movie result:', result)
      } else {
        console.log('Calling addMovie');
        result = await addMovie(formData)
        console.log('Add movie result:', result)
      }
      
      if (result?.success) {
        toast.success(movieId ? 'Movie updated successfully' : 'Movie created successfully')
        // Redirect after successful operation
        router.push('/movies')
        router.refresh()
      }
    } catch (error) {
      console.error('Error in form submission:', error)
      toast.error('Failed to save movie')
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
      {/* Title Field - CRITICAL */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
          Movie Title <span className="text-red-400">*</span>
        </label>
        <input
          id="title"
          {...register('title', { 
            required: 'Movie title is required',
            minLength: {
              value: 2,
              message: 'Title must be at least 2 characters'
            },
            maxLength: {
              value: 200,
              message: 'Title must be less than 200 characters'
            }
          })}
          type="text"
          placeholder="Enter movie title"
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white placeholder-gray-500"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
        )}
      </div>

      {/* Movie Link */}
      <div>
        <label htmlFor="movieLink" className="block text-sm font-medium text-gray-300 mb-2">
          Movie Link
        </label>
        <input
          id="movieLink"
          {...register('movieLink')}
          type="url"
          placeholder="Enter movie URL"
          className="w-full px-4 py-2 bg-dark-200 border border-dark-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-white placeholder-gray-500"
        />
        {errors.movieLink && (
          <p className="mt-1 text-sm text-red-400">{errors.movieLink.message}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-2">
          Category <span className="text-red-400">*</span>
        </label>
        <select
          id="category"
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
        <label htmlFor="thumbnail" className="block text-sm font-medium text-gray-300 mb-2">
          Thumbnail {!movieId && <span className="text-red-400">*</span>}
        </label>
        <input
          id="thumbnail"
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
        <label htmlFor="status" className="block text-sm font-medium text-gray-300 mb-2">
          Status
        </label>
        <select
          id="status"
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