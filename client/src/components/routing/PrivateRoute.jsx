import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/auth/AuthContext';

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, loading, user } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // If roles are specified, check if user has required role
  if (allowedRoles.length > 0) {
    if (!user || !allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard based on user role
      switch (user.role) {
        case 'admin':
          return <Navigate to="/admin/dashboard" />;
        case 'owner':
          return <Navigate to="/owner/dashboard" />;
        case 'warehouse_manager':
          return <Navigate to="/manager/dashboard" />;
        case 'sales_rep':
          return <Navigate to="/sales/dashboard" />;
        default:
          return <Navigate to="/dashboard" />;
      }
    }
  }

  return children;
};

export default PrivateRoute;