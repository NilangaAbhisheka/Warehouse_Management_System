import React, { useReducer, useEffect } from 'react';
import axios from '../../utils/axios';
import authReducer from './authReducer';
import { AuthContext } from './AuthContext';

// Token is handled by axios interceptor, but we keep this for localStorage management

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
    // Check if token exists
    if (!localStorage.token) {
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
      // Remove invalid token
      localStorage.removeItem('token');
      dispatch({ type: 'AUTH_ERROR' });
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
  const logout = () => {
    // Remove token from localStorage
    localStorage.removeItem('token');
    
    dispatch({ type: 'LOGOUT' });
  };

  // Clear Errors
  const clearErrors = () => dispatch({ type: 'CLEAR_ERRORS' });

  // Load user on initial render if token exists
  useEffect(() => {
    // Only try to load user if we have a token
    if (localStorage.getItem('token')) {
      loadUser();
    } else {
      // No token, set loading to false and isAuthenticated to false
      dispatch({ type: 'AUTH_ERROR' });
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
        loadUser,
        login,
        logout,
        clearErrors
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthState; 