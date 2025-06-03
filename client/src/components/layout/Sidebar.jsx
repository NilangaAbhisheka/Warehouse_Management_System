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
        
        
        {/* Truck and Route Management Section */}
        <div className="sidebar-section">
          <h5>Truck & Route Management</h5>
          <Nav.Item>
            <Link to="/trucks/manage" className="nav-link">
              <i className="fas fa-truck-loading me-2"></i>
              Manage Trucks
            </Link>
          </Nav.Item>
          <Nav.Item>
            <Link to="/routes/manage" className="nav-link">
              <i className="fas fa-route me-2"></i>
              Manage Routes
            </Link>
          </Nav.Item>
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
        
        {/* Distribution Reports Section */}
        <div className="sidebar-section">
          <h5>Distribution Reports</h5>
          <Nav.Item>
            <Link to="/distribution/trucks" className="nav-link">
              <i className="fas fa-truck me-2"></i>
              Truck Distribution
            </Link>
          </Nav.Item>
          <Nav.Item>
            <Link to="/distribution/map" className="nav-link">
              <i className="fas fa-map-marked-alt me-2"></i>
              Route Map
            </Link>
          </Nav.Item>
        </div>
        
        {/* Original Menu Items */}
        <div className="sidebar-section">
          <h5>Inventory</h5>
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
        </div>
        
        <div className="sidebar-section">
          <h5>Orders & Reports</h5>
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
        </div>
      </Nav>
    </div>
  );
};

export default Sidebar; 