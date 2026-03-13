import api from './api';

export const getMovies = async (params = {}) => {
  try {
    const response = await api.get('/movies', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMovieById = async (id) => {
  try {
    const response = await api.get(`/movies/${id}`);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

export const createMovie = async (formData) => {
  try {
    // Log FormData contents for debugging
    console.log('========== CREATING MOVIE ==========');
    console.log('FormData contents:');
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}: ${pair[1]} (${typeof pair[1]})`);
    }
    console.log('====================================');
    
    const response = await api.post('/movies', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('Create movie response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Create movie error:', error.response?.data || error);
    throw error;
  }
};

export const updateMovie = async (id, formData) => {
  try {
    // Log FormData contents for debugging
    console.log('========== UPDATING MOVIE ==========');
    console.log('FormData contents:');
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}: ${pair[1]} (${typeof pair[1]})`);
    }
    console.log('====================================');
    
    const response = await api.put(`/movies/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('Update movie response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Update movie error:', error.response?.data || error);
    throw error;
  }
};

export const deleteMovie = async (id) => {
  try {
    const response = await api.delete(`/movies/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const searchMovies = async (query, params = {}) => {
  try {
    const response = await api.get(`/movies/search/${query}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};