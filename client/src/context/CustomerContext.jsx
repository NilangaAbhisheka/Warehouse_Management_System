import React, { createContext, useContext, useReducer, useEffect } from 'react';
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

const CustomerContext = createContext();

const initialState = {
  customers: [],
  currentCustomer: null,
  loading: false,
  error: null,
  totalPages: 1,
  currentPage: 1,
  totalCustomers: 0
};

const customerReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: true, error: null };
    case 'SET_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_CUSTOMERS':
      return {
        ...state,
        loading: false,
        customers: action.payload.customers,
        totalPages: action.payload.totalPages,
        currentPage: action.payload.currentPage,
        totalCustomers: action.payload.totalCustomers
      };
    case 'SET_CURRENT_CUSTOMER':
      return { ...state, currentCustomer: action.payload, loading: false };
    case 'ADD_CUSTOMER':
      return {
        ...state,
        customers: [action.payload, ...state.customers],
        totalCustomers: state.totalCustomers + 1
      };
    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map(customer =>
          customer._id === action.payload._id ? action.payload : customer
        )
      };
    case 'DELETE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.filter(customer => customer._id !== action.payload),
        totalCustomers: state.totalCustomers - 1
      };
    default:
      return state;
  }
};

export const CustomerProvider = ({ children }) => {
  const [state, dispatch] = useReducer(customerReducer, initialState);

  const fetchCustomers = async (page = 1, limit = 10, search = '', status = '') => {
    try {
      dispatch({ type: 'SET_LOADING' });
      const response = await api.get(`/api/customers?page=${page}&limit=${limit}&search=${search}&status=${status}`);
      dispatch({
        type: 'SET_CUSTOMERS',
        payload: response.data
      });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.error || 'Error fetching customers'
      });
    }
  };

  const getCustomerById = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING' });
      const response = await api.get(`/api/customers/${id}`);
      dispatch({
        type: 'SET_CURRENT_CUSTOMER',
        payload: response.data
      });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.error || 'Error fetching customer'
      });
    }
  };

  const createCustomer = async (customerData) => {
    try {
      dispatch({ type: 'SET_LOADING' });
      const response = await api.post('/api/customers', customerData);
      dispatch({
        type: 'ADD_CUSTOMER',
        payload: response.data
      });
      return response.data;
    } catch (error) {
      let errorMessage;
      if (error.response?.data?.details) {
        if (Array.isArray(error.response.data.details)) {
          errorMessage = error.response.data.details;
        } else {
          errorMessage = error.response.data.details;
        }
      } else {
        errorMessage = error.response?.data?.error || 'Error creating customer';
      }
      dispatch({
        type: 'SET_ERROR',
        payload: errorMessage
      });
      throw error;
    }
  };

  const updateCustomer = async (id, customerData) => {
    try {
      dispatch({ type: 'SET_LOADING' });
      const response = await api.put(`/api/customers/${id}`, customerData);
      dispatch({
        type: 'UPDATE_CUSTOMER',
        payload: response.data
      });
      return response.data;
    } catch (error) {
      let errorMessage;
      if (error.response?.data?.details) {
        if (Array.isArray(error.response.data.details)) {
          errorMessage = error.response.data.details;
        } else {
          errorMessage = error.response.data.details;
        }
      } else {
        errorMessage = error.response?.data?.error || 'Error updating customer';
      }
      dispatch({
        type: 'SET_ERROR',
        payload: errorMessage
      });
      throw error;
    }
  };

  const deleteCustomer = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING' });
      await api.delete(`/api/customers/${id}`);
      dispatch({
        type: 'DELETE_CUSTOMER',
        payload: id
      });
    } catch (error) {
      let errorMessage;
      if (error.response?.data?.details) {
        if (Array.isArray(error.response.data.details)) {
          errorMessage = error.response.data.details;
        } else {
          errorMessage = error.response.data.details;
        }
      } else {
        errorMessage = error.response?.data?.error || 'Error deleting customer';
      }
      dispatch({
        type: 'SET_ERROR',
        payload: errorMessage
      });
      throw error;
    }
  };

  const getCustomersByLocation = async (longitude, latitude, radius) => {
    try {
      dispatch({ type: 'SET_LOADING' });
      const response = await api.get(
        `/api/customers/location?longitude=${longitude}&latitude=${latitude}&radius=${radius}`
      );
      dispatch({
        type: 'SET_CUSTOMERS',
        payload: {
          customers: response.data,
          currentPage: 1,
          totalPages: 1,
          totalCustomers: response.data.length
        }
      });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.error || 'Error fetching customers by location'
      });
    }
  };

  return (
    <CustomerContext.Provider
      value={{
        ...state,
        fetchCustomers,
        getCustomerById,
        createCustomer,
        updateCustomer,
        deleteCustomer,
        getCustomersByLocation
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomer must be used within a CustomerProvider');
  }
  return context;
}; 