import React, { useReducer, useEffect } from 'react';
import axios from 'axios';
import authReducer from './authReducer';
import { AuthContext } from './AuthContext';

// No need to create context here since we're importing it

const AuthState = ({ children }) => {
  const initialState = {
    token: localStorage.getItem('token'),
    isAuthenticated: null,
    loading: true,
    user: null,
    error: null
  };

  const [state, dispatch] = useReducer(authReducer, initialState);

  // Load User
  const loadUser = async () => {
    // Set token in headers for every request if it exists
    if (localStorage.token) {
      setAuthToken(localStorage.token);
    } else {
      // If no token is found, we can't load user
      dispatch({ type: 'AUTH_ERROR' });
      return;
    }

    try {
      const res = await axios.get('/api/auth/me');

      dispatch({
        type: 'USER_LOADED',
        payload: res.data.data
      });
    } catch (err) {
      console.error('Error loading user:', err);
      dispatch({ type: 'AUTH_ERROR' });
    }
  };

  // Register User
  const register = async (formData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axios.post('/api/auth/register', formData, config);

      // Set token in localStorage immediately
      localStorage.setItem('token', res.data.token);
      
      // Set token in axios headers
      setAuthToken(res.data.token);

      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: res.data
      });

      // Load user after successful registration
      await loadUser();
    } catch (err) {
      console.error('Registration error:', err);
      dispatch({
        type: 'REGISTER_FAIL',
        payload: err.response && err.response.data.errors ? err.response.data.errors[0].msg : 'Registration failed'
      });
    }
  };

  // Login User
  const login = async (formData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axios.post('/api/auth/login', formData, config);

      // Set token in localStorage immediately
      localStorage.setItem('token', res.data.token);
      
      // Set token in axios headers
      setAuthToken(res.data.token);

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data
      });

      // Load user after successful login
      await loadUser();
    } catch (err) {
      console.error('Login error:', err);
      dispatch({
        type: 'LOGIN_FAIL',
        payload: err.response && err.response.data.errors ? err.response.data.errors[0].msg : 'Invalid credentials'
      });
    }
  };

  // Logout
  const logout = () => dispatch({ type: 'LOGOUT' });

  // Clear Errors
  const clearErrors = () => dispatch({ type: 'CLEAR_ERRORS' });

  // Set auth token in headers
  const setAuthToken = (token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  // Load user on first run or refresh
  useEffect(() => {
    if (localStorage.token) {
      loadUser();
    }
    // eslint-disable-next-line
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        user: state.user,
        error: state.error,
        register,
        login,
        logout,
        loadUser,
        clearErrors
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthState; 