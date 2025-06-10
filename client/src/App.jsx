import React from 'react';
import { BrowserRouter as Router, Routes, Route, createBrowserRouter, RouterProvider as ReactRouterProvider } from 'react-router-dom';
import { router, RouterProvider as FutureProvider } from './router-future-flags';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthState from './context/auth/AuthState';
import { ProductProvider } from './context/product/ProductContext';
import { UserProvider } from './context/user/UserContext';
import { TruckLoadProvider } from './context/truckLoad/TruckLoadContext';
import { CustomerProvider } from './context/CustomerContext';
import PrivateRoute from './components/routing/PrivateRoute.jsx';
import Navbar from './components/layout/Navbar';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import OwnerDashboard from './pages/dashboard/OwnerDashboard';
import ManagerDashboard from './pages/dashboard/ManagerDashboard';
import SalesRepDashboard from './pages/dashboard/SalesRepDashboard';
import UserManagementPage from './pages/dashboard/UserManagementPage';
import InventoryPage from './pages/dashboard/InventoryPage';
import ProductCatalogPage from './pages/dashboard/ProductCatalogPage';
import ActivityLogsPage from './pages/dashboard/ActivityLogsPage';
import SystemManagementPage from './pages/dashboard/SystemManagementPage';
import SystemConfigPage from './pages/dashboard/SystemConfigPage';
import TruckManagementPage from './pages/dashboard/TruckManagementPage';
import RouteMapPage from './pages/dashboard/RouteMapPage';
import NotFound from './pages/NotFound';
import './App.css';

const App = () => {
  return (
    <AuthState>
      <UserProvider>
        <ProductProvider>
          <TruckLoadProvider>
            <CustomerProvider>
              <Router>
                <div className="App">
                  <Navbar />
                  <div className="container py-4">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      
                      {/* Default Dashboard */}
                      <Route 
                        path="/dashboard" 
                        element={
                          <PrivateRoute>
                            <Dashboard />
                          </PrivateRoute>
                        } 
                      />
                      
                      {/* Admin Routes */}
                      <Route 
                        path="/admin/dashboard" 
                        element={
                          <PrivateRoute allowedRoles={['admin']}>
                            <AdminDashboard />
                          </PrivateRoute>
                        } 
                      />
                      <Route 
                        path="/admin/users" 
                        element={
                          <PrivateRoute allowedRoles={['admin']}>
                            <UserManagementPage />
                          </PrivateRoute>
                        } 
                      />
                      <Route 
                        path="/admin/system" 
                        element={
                          <PrivateRoute allowedRoles={['admin']}>
                            <SystemManagementPage />
                          </PrivateRoute>
                        } 
                      />
                      <Route 
                        path="/admin/system/config" 
                        element={
                          <PrivateRoute allowedRoles={['admin']}>
                            <SystemConfigPage />
                          </PrivateRoute>
                        } 
                      />
                      <Route 
                        path="/admin/logs" 
                        element={
                          <PrivateRoute allowedRoles={['admin']}>
                            <ActivityLogsPage />
                          </PrivateRoute>
                        } 
                      />
                      
                      {/* Other Role Routes */}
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
                      
                      {/* Shared Routes */}
                      <Route 
                        path="/inventory" 
                        element={
                          <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                            <InventoryPage />
                          </PrivateRoute>
                        } 
                      />
                      <Route 
                        path="/products/catalog" 
                        element={
                          <PrivateRoute>
                            <ProductCatalogPage />
                          </PrivateRoute>
                        } 
                      />
                      
                      {/* Truck Management Route */}
                      <Route 
                        path="/trucks/manage" 
                        element={
                          <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                            <TruckManagementPage />
                          </PrivateRoute>
                        } 
                      />
                      
                      {/* Distribution Map Route */}
                      <Route 
                        path="/distribution/map" 
                        element={
                          <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                            <RouteMapPage />
                          </PrivateRoute>
                        } 
                      />
                      
                      {/* 404 Route */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </div>
                  <ToastContainer position="top-right" autoClose={3000} />
                </div>
              </Router>
            </CustomerProvider>
          </TruckLoadProvider>
        </ProductProvider>
      </UserProvider>
    </AuthState>
  );
};

export default App; 