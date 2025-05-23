import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../auth/AuthContext';

const TruckLoadContext = createContext();

export const useTruckLoad = () => useContext(TruckLoadContext);

export const TruckLoadProvider = ({ children }) => {
  const { token } = useAuth();
  const [truckLoads, setTruckLoads] = useState([]);
  const [currentTruckLoad, setCurrentTruckLoad] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});

  // Set auth token
  const setAuthToken = () => {
    if (token) {
      axios.defaults.headers.common['x-auth-token'] = token;
    } else {
      delete axios.defaults.headers.common['x-auth-token'];
    }
  };

  // Get all truck loads
  const getTruckLoads = async (page = 1, limit = 10) => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.get(`/api/truckloads?page=${page}&limit=${limit}`);
      setTruckLoads(res.data.data);
      setPagination(res.data.pagination);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch truck loads');
      setLoading(false);
    }
  };

  // Get truck loads by date
  const getTruckLoadsByDate = async (date) => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.get(`/api/truckloads/date/${date}`);
      setTruckLoads(res.data.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch truck loads for the date');
      setLoading(false);
    }
  };

  // Get truck load by ID
  const getTruckLoadById = async (id) => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.get(`/api/truckloads/${id}`);
      setCurrentTruckLoad(res.data.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch truck load details');
      setLoading(false);
    }
  };

  // Create a new truck load
  const createTruckLoad = async (truckLoadData) => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.post('/api/truckloads', truckLoadData);
      setTruckLoads([res.data.data.truckLoad, ...truckLoads]);
      setLoading(false);
      return { success: true, data: res.data.data };
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create truck load');
      setLoading(false);
      return { success: false, error: err.response?.data?.error || 'Failed to create truck load' };
    }
  };

  // Update truck load
  const updateTruckLoad = async (id, truckLoadData) => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.put(`/api/truckloads/${id}`, truckLoadData);
      setTruckLoads(
        truckLoads.map(tl => (tl._id === id ? res.data.data : tl))
      );
      setLoading(false);
      return { success: true, data: res.data.data };
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update truck load');
      setLoading(false);
      return { success: false, error: err.response?.data?.error || 'Failed to update truck load' };
    }
  };

  // Update products in a truck load
  const updateTruckLoadProducts = async (id, products) => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.put(`/api/truckloads/${id}/products`, { products });
      setLoading(false);
      return { success: true, data: res.data.data };
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update products');
      setLoading(false);
      return { success: false, error: err.response?.data?.error || 'Failed to update products' };
    }
  };

  // Delete truck load
  const deleteTruckLoad = async (id) => {
    setLoading(true);
    setAuthToken();

    try {
      await axios.delete(`/api/truckloads/${id}`);
      setTruckLoads(truckLoads.filter(tl => tl._id !== id));
      setLoading(false);
      return { success: true };
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete truck load');
      setLoading(false);
      return { success: false, error: err.response?.data?.error || 'Failed to delete truck load' };
    }
  };

  // Get truck loads for sales rep
  const getSalesRepTruckLoads = async () => {
    setLoading(true);
    setAuthToken();

    try {
      const res = await axios.get('/api/truckloads/salesrep');
      setTruckLoads(res.data.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch sales rep truck loads');
      setLoading(false);
    }
  };

  // Clear errors
  const clearErrors = () => setError(null);

  // Clear current truck load
  const clearCurrentTruckLoad = () => setCurrentTruckLoad(null);

  return (
    <TruckLoadContext.Provider
      value={{
        truckLoads,
        currentTruckLoad,
        loading,
        error,
        pagination,
        getTruckLoads,
        getTruckLoadsByDate,
        getTruckLoadById,
        createTruckLoad,
        updateTruckLoad,
        updateTruckLoadProducts,
        deleteTruckLoad,
        getSalesRepTruckLoads,
        clearErrors,
        clearCurrentTruckLoad
      }}
    >
      {children}
    </TruckLoadContext.Provider>
  );
};

export default TruckLoadContext; 