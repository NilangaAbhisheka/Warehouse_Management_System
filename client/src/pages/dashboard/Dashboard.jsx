import React, { useContext, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Spinner } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';

const Dashboard = () => {
  const { user, loading } = useContext(AuthContext);

  // Redirect to role-specific dashboard
  if (!loading && user) {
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
        break;
    }
  }

  return (
    <Container>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <div className="text-center">
          <h2>Loading your dashboard...</h2>
        </div>
      )}
    </Container>
  );
};

export default Dashboard;