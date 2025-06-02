import { createContext, useReducer, useContext, useMemo, useCallback, useRef } from 'react';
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

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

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
  const cacheRef = useRef({});
  const lastFetchRef = useRef(0);
  const isFetchingRef = useRef(false);

  const getProducts = useCallback(async (page = 1, limit = 10, search = '', category = '') => {
    const cacheKey = `${page}-${limit}-${search}-${category}`;
    const now = Date.now();

    // Check cache first
    if (cacheRef.current[cacheKey] && (now - lastFetchRef.current) < CACHE_DURATION) {
      dispatch({
        type: 'GET_PRODUCTS',
        payload: cacheRef.current[cacheKey]
      });
      return;
    }

    // Prevent concurrent fetches
    if (isFetchingRef.current) {
      return;
    }

    let retries = 0;
    isFetchingRef.current = true;
    
    while (retries < MAX_RETRIES) {
      try {
        dispatch({ type: 'SET_LOADING' });

        let url = `/api/products?page=${page}&limit=${limit}`;
        if (search) url += `&search=${search}`;
        if (category) url += `&category=${category}`;

        const res = await api.get(url);
        const payload = {
          products: res.data.data,
          pagination: res.data.pagination
        };

        // Update cache
        cacheRef.current[cacheKey] = payload;
        lastFetchRef.current = now;

        dispatch({
          type: 'GET_PRODUCTS',
          payload
        });
        
        return;
      } catch (err) {
        retries++;
        if (retries === MAX_RETRIES) {
          dispatch({
            type: 'PRODUCT_ERROR',
            payload: err.response?.data?.message || 'Error fetching products'
          });
          throw err;
        }
        await sleep(RETRY_DELAY * retries);
      } finally {
        isFetchingRef.current = false;
      }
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