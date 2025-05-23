import React from 'react';
import { Link } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <Nav className="flex-column">
        <div className="sidebar-header">
          <h4>Manager Tools</h4>
        </div>
        <Nav.Item>
          <Link to="/inventory" className="nav-link">
            <i className="fas fa-boxes me-2"></i>
            Inventory Management
          </Link>
        </Nav.Item>
        <Nav.Item>
          <Link to="/transfers" className="nav-link">
            <i className="fas fa-exchange-alt me-2"></i>
            Stock Transfers
          </Link>
        </Nav.Item>
        <Nav.Item>
          <Link to="/receiving" className="nav-link">
            <i className="fas fa-truck-loading me-2"></i>
            Receiving
          </Link>
        </Nav.Item>
        <Nav.Item>
          <Link to="/orders" className="nav-link">
            <i className="fas fa-clipboard-check me-2"></i>
            Order Fulfillment
          </Link>
        </Nav.Item>
        <Nav.Item>
          <Link to="/reports" className="nav-link">
            <i className="fas fa-chart-pie me-2"></i>
            Inventory Reports
          </Link>
        </Nav.Item>
        <Nav.Item>
          <Link to="/staff" className="nav-link">
            <i className="fas fa-users-cog me-2"></i>
            Staff Management
          </Link>
        </Nav.Item>
      </Nav>
    </div>
  );
};

export default Sidebar; 