import React from 'react';
import { Link } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import './Sidebar.css';

const SalesRepSidebar = () => {
  return (
    <div className="sidebar">
      <Nav className="flex-column">
        <div className="sidebar-header">
          <h4>Sales Rep Tools</h4>
        </div>
        
        {/* Customer Management Section */}
        <div className="sidebar-section">
          <h5>Customer Management</h5>
          <Nav.Item>
            <Link to="/customers/manage" className="nav-link">
              <i className="fas fa-users me-2"></i>
              Manage Customers
            </Link>
          </Nav.Item>
        </div>
        
        {/* Daily Sales Section */}
        <div className="sidebar-section">
          <h5>Daily Sales</h5>
          <Nav.Item>
            <Link to="/sales/dashboard" className="nav-link">
              <i className="fas fa-tachometer-alt me-2"></i>
              Dashboard
            </Link>
          </Nav.Item>
          <Nav.Item>
            <Link to="/sales/live" className="nav-link">
              <i className="fas fa-cash-register me-2"></i>
              Live Sales Entry
            </Link>
          </Nav.Item>
          <Nav.Item>
            <Link to="/sales/returns" className="nav-link">
              <i className="fas fa-undo-alt me-2"></i>
              Product Returns
            </Link>
          </Nav.Item>
        </div>
        
        {/* Products Section */}
        <div className="sidebar-section">
          <h5>Products</h5>
          <Nav.Item>
            <Link to="/products/out" className="nav-link">
              <i className="fas fa-truck-loading me-2"></i>
              Products Out
            </Link>
          </Nav.Item>
          <Nav.Item>
            <Link to="/products/catalog" className="nav-link">
              <i className="fas fa-tags me-2"></i>
              Product Catalog
            </Link>
          </Nav.Item>
        </div>
        
        {/* Reports & History Section */}
        <div className="sidebar-section">
          <h5>Reports & History</h5>
          <Nav.Item>
            <Link to="/sales/history" className="nav-link">
              <i className="fas fa-history me-2"></i>
              Sales History
            </Link>
          </Nav.Item>
          <Nav.Item>
            <Link to="/sales/reports" className="nav-link">
              <i className="fas fa-chart-bar me-2"></i>
              Sales Reports
            </Link>
          </Nav.Item>
        </div>
      </Nav>
    </div>
  );
};

export default SalesRepSidebar; 