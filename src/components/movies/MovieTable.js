'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiEdit2, FiTrash2, FiExternalLink } from 'react-icons/fi'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { deleteMovie } from '@/services/movies'
import toast from 'react-hot-toast'

const MovieTable = ({ movies, onDelete }) => {
  const router = useRouter()
  const [deleteLoading, setDeleteLoading] = useState(null)

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this movie?')) return

    setDeleteLoading(id)
    try {
      await deleteMovie(id)
      toast.success('Movie deleted successfully')
      onDelete?.()
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to delete movie'
      toast.error(message)
    } finally {
      setDeleteLoading(null)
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
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-dark-300">
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Thumbnail</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Movie Link</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Category</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Created At</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => (
            <tr key={movie._id} className="border-b border-dark-300 hover:bg-dark-200">
              <td className="py-3 px-4">
                {movie.thumbnail?.url ? (
                  <img
                    src={movie.thumbnail.url}
                    alt="Movie thumbnail"
                    className="w-16 h-9 object-cover rounded"
                  />
                ) : (
                  <div className="w-16 h-9 bg-dark-300 rounded flex items-center justify-center text-gray-500 text-xs">
                    No img
                  </div>
                )}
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
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(movie._id)}
                    isLoading={deleteLoading === movie._id}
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

export default MovieTable
