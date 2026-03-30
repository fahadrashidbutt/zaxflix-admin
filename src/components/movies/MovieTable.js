'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiEdit2, FiTrash2, FiExternalLink, FiCheckSquare, FiSquare } from 'react-icons/fi'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { deleteMovie } from '@/services/movies'
import toast from 'react-hot-toast'

const MovieTable = ({ movies, onDelete }) => {
  const router = useRouter()
  const [deleteLoading, setDeleteLoading] = useState(null)
  const [selectedMovies, setSelectedMovies] = useState([])
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false)

  // Handle individual movie deletion
  const handleDelete = async (movieId) => {
    if (!confirm('Are you sure you want to delete this movie?')) return

    setDeleteLoading(movieId)
    try {
      await deleteMovie(movieId)
      toast.success('Movie deleted successfully')
      
      // Remove from selected movies if it was selected
      setSelectedMovies(prev => prev.filter(id => id !== movieId))
      
      // Call the onDelete callback to refresh the movie list
      if (onDelete) {
        onDelete()
      }
    } catch (error) {
      console.error('Failed to delete movie:', error)
      toast.error('Failed to delete movie')
    } finally {
      setDeleteLoading(null)
    }
  }

  // Handle individual checkbox selection
  const handleSelectMovie = (movieId) => {
    setSelectedMovies(prev => {
      if (prev.includes(movieId)) {
        return prev.filter(id => id !== movieId)
      } else {
        return [...prev, movieId]
      }
    })
  }

  // Handle select all checkbox
  const handleSelectAll = () => {
    if (selectedMovies.length === movies.length) {
      setSelectedMovies([])
    } else {
      setSelectedMovies(movies.map(movie => movie._id))
    }
  }

  // Check if all movies are selected
  const isAllSelected = movies.length > 0 && selectedMovies.length === movies.length

  // Check if some movies are selected (for indeterminate state)
  const isSomeSelected = selectedMovies.length > 0 && selectedMovies.length < movies.length

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedMovies.length === 0) {
      toast.error('No movies selected')
      return
    }

    if (!confirm(`Are you sure you want to delete ${selectedMovies.length} movie${selectedMovies.length > 1 ? 's' : ''}?`)) return

    setBulkDeleteLoading(true)
    let successCount = 0
    let errorCount = 0

    // Delete movies one by one
    for (const movieId of selectedMovies) {
      try {
        await deleteMovie(movieId)
        successCount++
      } catch (error) {
        errorCount++
        console.error(`Failed to delete movie ${movieId}:`, error)
      }
    }

    // Clear selection
    setSelectedMovies([])
    setBulkDeleteLoading(false)

    // Show result message
    if (successCount > 0) {
      toast.success(`Successfully deleted ${successCount} movie${successCount > 1 ? 's' : ''}`)
      if (onDelete) {
        onDelete()
      }
    }
    
    if (errorCount > 0) {
      toast.error(`Failed to delete ${errorCount} movie${errorCount > 1 ? 's' : ''}`)
    }
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        No movies found.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Bulk Actions Bar */}
      {selectedMovies.length > 0 && (
        <div className="flex items-center justify-between bg-dark-200 p-4 rounded-lg border border-dark-300">
          <div className="flex items-center space-x-4">
            <span className="text-white font-medium">
              {selectedMovies.length} movie{selectedMovies.length > 1 ? 's' : ''} selected
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedMovies([])}
              className="text-gray-400 hover:text-white"
            >
              Clear Selection
            </Button>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={handleBulkDelete}
            isLoading={bulkDeleteLoading}
            disabled={bulkDeleteLoading}
          >
            <FiTrash2 className="w-4 h-4 mr-2" />
            Delete Selected ({selectedMovies.length})
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-300">
              <th className="text-left py-3 px-4 text-gray-400 font-medium w-12">
                {/* Select All Checkbox */}
                <div className="flex items-center justify-center">
                  <button
                    onClick={handleSelectAll}
                    className="text-gray-400 hover:text-white focus:outline-none"
                    title={isAllSelected ? "Deselect all" : "Select all"}
                  >
                    {isAllSelected ? (
                      <FiCheckSquare className="w-5 h-5 text-primary-500" />
                    ) : isSomeSelected ? (
                      <div className="relative">
                        <FiSquare className="w-5 h-5" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-2.5 h-2.5 bg-primary-500 rounded-sm"></div>
                        </div>
                      </div>
                    ) : (
                      <FiSquare className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Thumbnail</th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Title</th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Movie Link</th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Category</th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Created At</th>
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {movies.map((movie) => (
              <tr 
                key={movie._id} 
                className={`border-b border-dark-300 hover:bg-dark-200 transition-colors ${
                  selectedMovies.includes(movie._id) ? 'bg-dark-200 bg-opacity-50' : ''
                }`}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center justify-center">
                    <button
                      onClick={() => handleSelectMovie(movie._id)}
                      className="text-gray-400 hover:text-white focus:outline-none"
                    >
                      {selectedMovies.includes(movie._id) ? (
                        <FiCheckSquare className="w-5 h-5 text-primary-500" />
                      ) : (
                        <FiSquare className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </td>
                <td className="py-3 px-4">
                  {movie.thumbnail?.url ? (
                    <img
                      src={movie.thumbnail.url}
                      alt={movie.title || 'Movie thumbnail'}
                      className="w-16 h-9 object-cover rounded"
                    />
                  ) : (
                    <div className="w-16 h-9 bg-dark-300 rounded flex items-center justify-center text-gray-500 text-xs">
                      No img
                    </div>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="font-medium text-white">
                    {movie.title || <span className="text-gray-500 italic">Untitled</span>}
                  </div>
                </td>
                <td className="py-3 px-4">
                  {movie.movieLink ? (
                    <a
                      href={movie.movieLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-primary-600 flex items-center space-x-1"
                    >
                      <span className="truncate max-w-xs">{movie.movieLink}</span>
                      <FiExternalLink className="w-4 h-4 flex-shrink-0" />
                    </a>
                  ) : (
                    <span className="text-gray-500 italic">No link</span>
                  )}
                </td>
                <td className="py-3 px-4 text-gray-300">
                  {movie.category?.name || <span className="text-gray-500 italic">—</span>}
                </td>
                <td className="py-3 px-4">
                  <Badge variant={movie.status}>
                    {movie.status}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-gray-300">
                  {movie.createdAt
                    ? new Date(movie.createdAt).toLocaleDateString()
                    : '—'}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => router.push(`/movies/${movie._id}`)}
                      title="Edit movie"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(movie._id)}
                      isLoading={deleteLoading === movie._id}
                      title="Delete movie"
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
    </div>
  )
}

export default MovieTable