import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import './Navbar.css';

const MainNavbar = () => {
  const { isAuthenticated, logout, user } = useContext(AuthContext);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      setScrolled(isScrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  // Check if current path matches link
  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  const authLinks = (
    <>
      <Nav.Link 
        as={Link} 
        to={getDashboardUrl()}
        className={`nav-link-modern ${isActiveLink(getDashboardUrl()) ? 'active' : ''}`}
      >
        <i className="fas fa-tachometer-alt nav-icon"></i>
        <span>Dashboard</span>
      </Nav.Link>
      
      {user?.role === 'admin' && (
        <>
          <Nav.Link 
            as={Link} 
            to="/admin/users"
            className={`nav-link-modern ${isActiveLink('/admin/users') ? 'active' : ''}`}
          >
            <i className="fas fa-users-cog nav-icon"></i>
            <span>Users</span>
          </Nav.Link>
          <Nav.Link 
            as={Link} 
            to="/admin/system"
            className={`nav-link-modern ${isActiveLink('/admin/system') ? 'active' : ''}`}
          >
            <i className="fas fa-cogs nav-icon"></i>
            <span>System</span>
          </Nav.Link>
          <Nav.Link 
            as={Link} 
            to="/admin/logs"
            className={`nav-link-modern ${isActiveLink('/admin/logs') ? 'active' : ''}`}
          >
            <i className="fas fa-clipboard-list nav-icon"></i>
            <span>Logs</span>
          </Nav.Link>
        </>
      )}
      
      {['admin', 'owner', 'warehouse_manager'].includes(user?.role) && (
        <Nav.Link 
          as={Link} 
          to="/inventory"
          className={`nav-link-modern ${isActiveLink('/inventory') ? 'active' : ''}`}
        >
          <i className="fas fa-boxes nav-icon"></i>
          <span>Inventory</span>
        </Nav.Link>
      )}
      
      <Nav.Link 
        as={Link} 
        to="/products/catalog"
        className={`nav-link-modern ${isActiveLink('/products/catalog') ? 'active' : ''}`}
      >
        <i className="fas fa-tags nav-icon"></i>
        <span>Products</span>
      </Nav.Link>

      {/* User Profile Dropdown */}
      <Dropdown align="end">
        <Dropdown.Toggle 
          as={Nav.Link} 
          className="nav-link-modern nav-link-user"
          id="user-dropdown"
        >
          <i className="fas fa-user-circle nav-icon"></i>
          <span>{user?.name}</span>
          <span className="badge bg-light text-dark ms-2">
            {formatRole(user?.role)}
          </span>
        </Dropdown.Toggle>

        <Dropdown.Menu className="dropdown-menu-modern">
          <Dropdown.Item 
            as={Link} 
            to="/profile" 
            className="dropdown-item-modern"
          >
            <i className="fas fa-user me-2"></i>
            Profile Settings
          </Dropdown.Item>
          <Dropdown.Item 
            as={Link} 
            to="/notifications" 
            className="dropdown-item-modern"
          >
            <i className="fas fa-bell me-2"></i>
            Notifications
            <span className="notification-badge">3</span>
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item 
            onClick={onLogout}
            className="dropdown-item-modern text-danger"
          >
            <i className="fas fa-sign-out-alt me-2"></i>
            Logout
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </>
  );

  const guestLinks = (
    <>
      <Nav.Link 
        as={Link} 
        to="/login"
        className={`nav-link-modern ${isActiveLink('/login') ? 'active' : ''}`}
      >
        <i className="fas fa-sign-in-alt nav-icon"></i>
        <span>Login</span>
      </Nav.Link>
      <Nav.Link 
        as={Link} 
        to="/register"
        className={`nav-link-modern ${isActiveLink('/register') ? 'active' : ''}`}
      >
        <i className="fas fa-user-plus nav-icon"></i>
        <span>Register</span>
      </Nav.Link>
    </>
  );

  return (
    <Navbar 
      className={`modern-navbar ${scrolled ? 'scrolled' : ''}`}
      variant="dark" 
      expand="lg" 
      fixed="top"
    >
      <Container>
        <Navbar.Brand 
          as={Link} 
          to="/" 
          className="navbar-brand-modern"
        >
          <span>Warehouse Pro</span>
        </Navbar.Brand>
        
        <Navbar.Toggle 
          aria-controls="basic-navbar-nav" 
          className="navbar-toggler-modern"
        >
          <span className="navbar-toggler-icon navbar-toggler-icon-modern"></span>
        </Navbar.Toggle>
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto navbar-nav-modern">
            {isAuthenticated ? authLinks : guestLinks}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default MainNavbar; 