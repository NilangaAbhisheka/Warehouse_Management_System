import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AuthState from './context/auth/AuthState';
import PrivateRoute from './components/routing/PrivateRoute';
import Navbar from './components/layout/Navbar';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import OwnerDashboard from './pages/dashboard/OwnerDashboard';
import ManagerDashboard from './pages/dashboard/ManagerDashboard';
import SalesRepDashboard from './pages/dashboard/SalesRepDashboard';
import NotFound from './pages/NotFound';
import './App.css';

const App = () => {
  return (
    <AuthState>
      <Router>
        <div className="App">
          <Navbar />
          <div className="container py-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route 
                path="/dashboard" 
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/admin/dashboard" 
                element={
                  <PrivateRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/owner/dashboard" 
                element={
                  <PrivateRoute allowedRoles={['owner']}>
                    <OwnerDashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/manager/dashboard" 
                element={
                  <PrivateRoute allowedRoles={['warehouse_manager']}>
                    <ManagerDashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/sales/dashboard" 
                element={
                  <PrivateRoute allowedRoles={['sales_rep']}>
                    <SalesRepDashboard />
                  </PrivateRoute>
                } 
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthState>
  );
};

export default App; 