import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import AuthState from './context/auth/AuthState';
import { ProductProvider } from './context/product/ProductContext';
import { UserProvider } from './context/user/UserContext';
import { TruckLoadProvider } from './context/truckLoad/TruckLoadContext';
import { CustomerProvider } from './context/CustomerContext';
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
import LiveSalesEntryPage from './pages/dashboard/LiveSalesEntryPage';
import SalesHistoryPage from './pages/dashboard/SalesHistoryPage';
import SalesRepTruckLoadsPage from './pages/dashboard/SalesRepTruckLoadsPage';
import ProductReturnsPage from './pages/dashboard/ProductReturnsPage';
import ProductsOutPage from './pages/dashboard/ProductsOutPage';
import CustomerManagement from './pages/CustomerManagement';
import UserManagementPage from './pages/dashboard/UserManagementPage';
import InventoryPage from './pages/dashboard/InventoryPage';
import ProductCatalogPage from './pages/dashboard/ProductCatalogPage';
import ActivityLogsPage from './pages/dashboard/ActivityLogsPage';
import SystemManagementPage from './pages/dashboard/SystemManagementPage';
import SystemConfigPage from './pages/dashboard/SystemConfigPage';
import TruckManagementPage from './pages/dashboard/TruckManagementPage';
import NotFound from './pages/NotFound';
import RouteMapPage from './pages/dashboard/RouteMapPage';
import RouteManagementPage from './pages/dashboard/RouteManagementPage';
import BusinessOverview from './components/BusinessOverview';
import FinancialReport from './pages/dashboard/FinancialReport';
import OwnerUserManagementPage from './pages/dashboard/OwnerUserManagementPage';
import ProductInsights from './components/dashboard/ProductInsights';
import './App.css';

// Create a theme instance
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthState>
        <UserProvider>
          <ProductProvider>
            <TruckLoadProvider>
              <CustomerProvider>
                <Router>
                  <div className="App">
                    <Navbar />
                    <div className="container main-content py-4">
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
                          path="/owner/users" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <OwnerUserManagementPage />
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
                        
                        {/* Owner Routes */}
                        <Route 
                          path="/owner/dashboard" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <OwnerDashboard />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/business/overview" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <BusinessOverview />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/business/product-insights" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <ProductInsights />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/business/financial-report" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <FinancialReport />
                            </PrivateRoute>
                          } 
                        />
                        
                        {/* Other Role Routes */}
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
                        
                        {/* Route Management Route */}
                        <Route 
                          path="/routes/manage" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <RouteManagementPage />
                            </PrivateRoute>
                          } 
                        />
                        
                        {/* Sales Routes */}
                        <Route 
                          path="/sales/live" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <LiveSalesEntryPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/sales/history" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <SalesHistoryPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/sales/truckloads" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <SalesRepTruckLoadsPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/sales/returns" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <ProductReturnsPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/products/out" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <ProductsOutPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/customers/manage" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep', 'warehouse_manager', 'owner']}>
                              <CustomerManagement />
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
    </ThemeProvider>
  );
};

export default App; 