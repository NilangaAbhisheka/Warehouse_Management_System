import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../../utils/axios';
import { AuthContext } from '../auth/AuthContext';

// Create User context
export const UserContext = createContext();

// Provider component
export const UserProvider = ({ children }) => {
  const { token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get all users
  const getUsers = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/api/users');
      setUsers(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.response?.data?.message || 'Error fetching users');
      setLoading(false);
    }
  };

  // Create user
  const createUser = async (userData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axiosInstance.post('/api/users', userData, config);
      setUsers([...users, res.data.data]);
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error('Error creating user:', err);
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Error creating user');
      return { success: false, error: err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Error creating user' };
    }
  };

  // Update user
  const updateUser = async (id, userData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axiosInstance.put(`/api/users/${id}`, userData, config);
      setUsers(users.map(user => user.id === id ? res.data.data : user));
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err.response?.data?.message || 'Error updating user');
      return { success: false, error: err.response?.data?.message || 'Error updating user' };
    }
  };

  // Reset user password
  const resetPassword = async (id, newPassword) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axiosInstance.put(`/api/users/${id}/reset-password`, { password: newPassword }, config);
      return { success: true, data: res.data.data };
    } catch (err) {
      console.error('Error resetting password:', err);
      setError(err.response?.data?.message || 'Error resetting password');
      return { success: false, error: err.response?.data?.message || 'Error resetting password' };
    }
  };

  // Delete user
  const deleteUser = async (id) => {
    try {
      await axiosInstance.delete(`/api/users/${id}`);
      setUsers(users.filter(user => user.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || 'Error deleting user');
      return { success: false, error: err.response?.data?.message || 'Error deleting user' };
    }
  };

  // Clear errors
  const clearErrors = () => setError(null);

  // Set up token in headers when available
  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  return (
    <UserContext.Provider
      value={{
        users,
        loading,
        error,
        getUsers,
        createUser,
        updateUser,
        deleteUser,
        resetPassword,
        clearErrors
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Create a hook to use the user context
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}; 