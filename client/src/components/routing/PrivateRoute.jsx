import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/auth/AuthContext';

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, loading, user } = useContext(AuthContext);

  // If not authenticated, redirect to login
  if (!isAuthenticated && !loading) {
    return <Navigate to="/login" />;
  }

  // If roles are specified and user role doesn't match, redirect to dashboard
  if (
    allowedRoles.length > 0 &&
    user &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/dashboard" />;
  }

  // While loading, show minimal UI
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // If authenticated and authorized (or no roles required), render children
  return children;
};

export default PrivateRoute;