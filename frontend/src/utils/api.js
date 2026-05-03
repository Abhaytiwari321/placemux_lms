import { API_URL } from '../config';

const getAuthHeaders = () => {
  const token = localStorage.getItem('placemux_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

export const apiFetch = async (endpoint, options = {}) => {
  const headers = getAuthHeaders();
  
  const config = {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    }
  };

  // If it's FormData, don't set Content-Type (browser will set it with boundary)
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);
  
  if (response.status === 401) {
    // Handle unauthorized (e.g., redirect to login)
    localStorage.removeItem('placemux_token');
    localStorage.removeItem('placemux_user');
    window.location.href = '/login';
  }

  return response;
};
