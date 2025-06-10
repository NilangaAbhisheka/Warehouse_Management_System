import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';

const MainNavbar = () => {
  const { isAuthenticated, logout, user } = useContext(AuthContext);

  const onLogout = () => {
    logout();
  };

  // Function to determine dashboard URL based on role
  const getDashboardUrl = () => {
    if (!user) return '/dashboard';

    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'owner':
        return '/owner/dashboard';
      case 'warehouse_manager':
        return '/manager/dashboard';
      case 'sales_rep':
        return '/sales/dashboard';
      default:
        return '/dashboard';
    }
  };

  // Format role for display
  const formatRole = (role) => {
    if (!role) return '';
    
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'owner':
        return 'Owner';
      case 'warehouse_manager':
        return 'Warehouse Manager';
      case 'sales_rep':
        return 'Sales Representative';
      default:
        return role;
    }
  };

  const authLinks = (
    <>
      <Nav.Link as={Link} to={getDashboardUrl()}>Dashboard</Nav.Link>
      {user?.role === 'admin' && (
        <>
          <Nav.Link as={Link} to="/admin/users">Users</Nav.Link>
          <Nav.Link as={Link} to="/admin/system">System</Nav.Link>
          <Nav.Link as={Link} to="/admin/logs">Logs</Nav.Link>
        </>
      )}
      {user?.role === 'owner' && (
        <Nav.Link as={Link} to="/owner/users">Users</Nav.Link>
      )}
      {['admin', 'owner', 'warehouse_manager'].includes(user?.role) && (
        <Nav.Link as={Link} to="/inventory">Inventory</Nav.Link>
      )}
      <Nav.Link as={Link} to="/products/catalog">Products</Nav.Link>
      {user && (
        <Nav.Link className="text-light">
          <i className="fas fa-user"></i> {user.name} ({formatRole(user.role)})
        </Nav.Link>
      )}
      <Nav.Link onClick={onLogout} href="#!">
        <i className="fas fa-sign-out-alt"></i> <span>Logout</span>
      </Nav.Link>
    </>
  );

  const guestLinks = (
    <>
      <Nav.Link as={Link} to="/login">Login</Nav.Link>
      <Nav.Link as={Link} to="/register">Register</Nav.Link>
    </>
  );

  return (
    <Navbar bg="primary" variant="dark" expand="lg" className="mb-3">
      <Container>
        <Navbar.Brand as={Link} to="/">Warehouse Management</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {isAuthenticated ? authLinks : guestLinks}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default MainNavbar; 