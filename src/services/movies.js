import api from './api'

export const getMovies = async (params = {}) => {
  try {
    const response = await api.get('/movies', { params })
    return response.data // { success, message, data: { movies, stats }, pagination }
  } catch (error) {
    console.error('Get movies error:', error)
    throw error
  }
}

export const getMovieById = async (id) => {
  try {
    const response = await api.get(`/movies/${id}`)
    return response.data.data // Return the actual movie object
  } catch (error) {
    console.error('Get movie by id error:', error)
    throw error
  }
}

export const createMovie = async (formData) => {
  try {
    const response = await api.post('/movies', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data.data
  } catch (error) {
    console.error('Create movie error:', error)
    throw error
  }
}

export const updateMovie = async (id, formData) => {
  try {
    const response = await api.put(`/movies/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data.data
  } catch (error) {
    console.error('Update movie error:', error)
    throw error
  }
}

export const deleteMovie = async (id) => {
  try {
    const response = await api.delete(`/movies/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete movie error:', error)
    throw error
  }
}