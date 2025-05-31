import { createContext, useReducer, useContext, useMemo, useCallback } from 'react';
import axios from 'axios';
import productReducer from './productReducer';
import { useAuth } from '../auth/AuthContext';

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

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const initialState = {
    products: [],
    product: null,
    loading: false,
    error: null,
    pagination: {
      total: 0,
      page: 1,
      pages: 1
    }
  };

  const [state, dispatch] = useReducer(productReducer, initialState);
  const { token } = useAuth();

  // Memoize getProducts function
  const getProducts = useCallback(async (page = 1, limit = 10, search = '', category = '') => {
    try {
      dispatch({ type: 'SET_LOADING' });

      let url = `/api/products?page=${page}&limit=${limit}`;
      if (search) url += `&search=${search}`;
      if (category) url += `&category=${category}`;

      const res = await api.get(url);

      dispatch({
        type: 'GET_PRODUCTS',
        payload: {
          products: res.data.data,
          pagination: res.data.pagination
        }
      });
    } catch (err) {
      dispatch({
        type: 'PRODUCT_ERROR',
        payload: err.response?.data?.message || 'Error fetching products'
      });
    }
  }, []);

  // Get single product
  const getProduct = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING' });

      const res = await api.get(`/api/products/${id}`);

      dispatch({
        type: 'GET_PRODUCT',
        payload: res.data.data
      });
    } catch (err) {
      dispatch({
        type: 'PRODUCT_ERROR',
        payload: err.response?.data?.message || 'Error fetching product'
      });
    }
  };

  // Create new product
  const createProduct = async (productData) => {
    try {
      dispatch({ type: 'SET_LOADING' });

      const res = await api.post('/api/products', productData);

      dispatch({
        type: 'CREATE_PRODUCT',
        payload: res.data.data
      });

      return { success: true, data: res.data.data };
    } catch (err) {
      dispatch({
        type: 'PRODUCT_ERROR',
        payload: err.response?.data?.message || 'Error creating product'
      });
      return { success: false, error: err.response?.data?.message || 'Error creating product' };
    }
  };

  // Update product
  const updateProduct = async (id, productData) => {
    try {
      dispatch({ type: 'SET_LOADING' });

      const res = await api.put(`/api/products/${id}`, productData);

      dispatch({
        type: 'UPDATE_PRODUCT',
        payload: res.data.data
      });
      
      return { success: true, data: res.data.data };
    } catch (err) {
      dispatch({
        type: 'PRODUCT_ERROR',
        payload: err.response?.data?.message || 'Error updating product'
      });
      return { success: false, error: err.response?.data?.message || 'Error updating product' };
    }
  };

  // Delete product
  const deleteProduct = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING' });

      await api.delete(`/api/products/${id}`);

      dispatch({
        type: 'DELETE_PRODUCT',
        payload: id
      });
      
      return { success: true };
    } catch (err) {
      dispatch({
        type: 'PRODUCT_ERROR',
        payload: err.response?.data?.message || 'Error deleting product'
      });
      return { success: false, error: err.response?.data?.message || 'Error deleting product' };
    }
  };

  // Clear errors
  const clearErrors = () => dispatch({ type: 'CLEAR_ERRORS' });

  return (
    <ProductContext.Provider
      value={{
        products: state.products,
        product: state.product,
        loading: state.loading,
        error: state.error,
        pagination: state.pagination,
        getProducts,
        getProduct,
        createProduct,
        updateProduct,
        deleteProduct,
        clearErrors
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

// Custom hook to use the product context
export const useProduct = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProduct must be used within a ProductProvider');
  }
  return context;
}; 