import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const createReturn = async (returnData) => {
  try {
    const response = await api.post('/api/returns', returnData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getReturns = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/api/returns?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getReturnById = async (id) => {
  try {
    const response = await api.get(`/api/returns/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getReturnInvoice = async (id) => {
  try {
    const response = await api.get(`/api/returns/${id}/invoice`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}; 