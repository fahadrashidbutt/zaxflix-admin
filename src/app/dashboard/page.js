'use client'

import { useEffect, useState } from 'react'
import { getMovies } from '@/services/movies'
import { getCategories } from '@/services/categories'
import Card from '@/components/ui/Card'
import { FiFilm, FiFolder, FiEye } from 'react-icons/fi'
import Link from 'next/link'

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalMovies: 0,
    activeMovies: 0,
    totalCategories: 0,
    recentMovies: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [moviesRes, categoriesRes] = await Promise.all([
        getMovies({ limit: 5 }),
        getCategories()
      ])

      setStats({
        totalMovies: moviesRes.data?.stats?.totalMovies || 0,
        activeMovies: moviesRes.data?.stats?.activeMovies || 0,
        totalCategories: categoriesRes.data?.length || 0,
        recentMovies: moviesRes.data?.movies?.slice(0, 5) || []
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Movies',
      value: stats.totalMovies,
      icon: FiFilm,
      color: 'primary'
    },
    {
      title: 'Active Movies',
      value: stats.activeMovies,
      icon: FiEye,
      color: 'green'
    },
    {
      title: 'Categories',
      value: stats.totalCategories,
      icon: FiFolder,
      color: 'yellow'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.title}</p>
                <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
              </div>
              <div className={`p-3 bg-${stat.color}-600/20 rounded-full`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Movies */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Movies</h2>
          <Link href="/movies" className="text-primary-600 hover:text-primary-500 text-sm">
            View All
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-300">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Thumbnail</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Movie Link</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Category</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentMovies.map((movie) => (
                <tr key={movie._id} className="border-b border-dark-300 hover:bg-dark-200">
                  <td className="py-3 px-4">
                    {movie.thumbnail?.url && (
                      <img 
                        src={movie.thumbnail.url} 
                        alt="Movie thumbnail"
                        className="w-16 h-9 object-cover rounded"
                      />
                    )}
                  </td>
                  <td className="py-3 px-4 text-white">
                    <a href={movie.movieLink} target="_blank" rel="noopener noreferrer" 
                       className="hover:text-primary-600 truncate block max-w-xs">
                      {movie.movieLink}
                    </a>
                  </td>
                  <td className="py-3 px-4 text-gray-300">{movie.category?.name}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      movie.status === 'active' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-dark-400 text-gray-300'
                    }`}>
                      {movie.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}