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
import Home from './pages/Home.jsx';
import Login from './pages/auth/Login.jsx';
import Dashboard from './pages/dashboard/Dashboard.jsx';
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx';
import OwnerDashboard from './pages/dashboard/OwnerDashboard.jsx';
import ManagerDashboard from './pages/dashboard/ManagerDashboard.jsx';
import SalesRepDashboard from './pages/dashboard/SalesRepDashboard.jsx';
import UserManagementPage from './pages/dashboard/UserManagementPage.jsx';
import InventoryPage from './pages/dashboard/InventoryPage.jsx';
import ProductCatalogPage from './pages/dashboard/ProductCatalogPage.jsx';
import ActivityLogsPage from './pages/dashboard/ActivityLogsPage.jsx';
import SystemManagementPage from './pages/dashboard/SystemManagementPage.jsx';
import TruckDistributionPage from './pages/dashboard/TruckDistributionPage.jsx';
import TruckManagementPage from './pages/dashboard/TruckManagementPage.jsx';
import RouteManagementPage from './pages/dashboard/RouteManagementPage.jsx';
import RouteMapPage from './pages/dashboard/RouteMapPage.jsx';
import ProductsOutPage from './pages/dashboard/ProductsOutPage.jsx';
import LiveSalesEntryPage from './pages/dashboard/LiveSalesEntryPage.jsx';
import ProductReturnsPage from './pages/dashboard/ProductReturnsPage.jsx';
import SalesHistoryPage from './pages/dashboard/SalesHistoryPage.jsx';
import CustomerManagement from './pages/CustomerManagement.jsx';
import BusinessOverviewPage from './pages/BusinessOverviewPage.jsx';
import FinancialReport from './pages/FinancialReport.jsx';
import NotFound from './pages/NotFound.jsx';
import TruckLoadPage from './pages/dashboard/TruckLoadPage.jsx';
import TruckLoadsListPage from './pages/dashboard/TruckLoadsListPage.jsx';
import SalesRepTruckLoadsPage from './pages/dashboard/SalesRepTruckLoadsPage.jsx';
import ReturnForm from './components/returns/ReturnForm';
import ReturnDetails from './components/returns/ReturnDetails';
import CalendarPage from './pages/dashboard/CalendarPage.jsx';
import TaskBoardPage from './pages/dashboard/TaskBoardPage.jsx';
import './App.css';

const App = () => {
  return (
    <AuthState>
      <UserProvider>
        <ProductProvider>
          <TruckLoadProvider>
            <CustomerProvider>
              <Router future={router.future}>
                <FutureProvider>
                  <div className="App">
                    <Navbar />
                    <div className="container py-4">
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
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
                        <Route 
                          path="/users/manage" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner']}>
                              <UserManagementPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/customers/manage" 
                          element={
                            <PrivateRoute allowedRoles={['owner', 'warehouse_manager', 'sales_rep']}>
                              <CustomerManagement />
                            </PrivateRoute>
                          } 
                        />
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
                        <Route 
                          path="/products/out" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <ProductsOutPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/sales/live" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <LiveSalesEntryPage />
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
                          path="/sales/returns/new" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <ReturnForm />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/sales/returns/:id" 
                          element={
                            <PrivateRoute allowedRoles={['sales_rep']}>
                              <ReturnDetails />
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
                          path="/distribution/trucks" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <TruckDistributionPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/distribution/map" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <RouteMapPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/trucks/manage" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <TruckManagementPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/routes/manage" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <RouteManagementPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/logs" 
                          element={
                            <PrivateRoute allowedRoles={['admin']}>
                              <ActivityLogsPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/system/manage" 
                          element={
                            <PrivateRoute allowedRoles={['admin']}>
                              <SystemManagementPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/trucks/load" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <TruckLoadPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/trucks/loads" 
                          element={
                            <PrivateRoute allowedRoles={['admin', 'owner', 'warehouse_manager']}>
                              <TruckLoadsListPage />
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
                          path="/business/overview" 
                          element={
                            <PrivateRoute allowedRoles={['owner', 'admin']}>
                              <BusinessOverviewPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/business/financial-report" 
                          element={
                            <PrivateRoute allowedRoles={['owner', 'admin']}>
                              <FinancialReport />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/calendar" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <CalendarPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route 
                          path="/tasks" 
                          element={
                            <PrivateRoute allowedRoles={['owner']}>
                              <TaskBoardPage />
                            </PrivateRoute>
                          } 
                        />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </div>
                    <ToastContainer position="top-right" autoClose={3000} />
                  </div>
                </FutureProvider>
              </Router>
            </CustomerProvider>
          </TruckLoadProvider>
        </ProductProvider>
      </UserProvider>
    </AuthState>
  );
};

export default App; 