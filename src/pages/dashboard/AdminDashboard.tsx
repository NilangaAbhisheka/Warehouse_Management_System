import React from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaUsers,
  FaWarehouse,
  FaTruck,
  FaRoute,
  FaIndustry,
} from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import "./AdminDashboard.css";

const AdminDashboard: React.FC = () => {
  const analyticsData = {
    revenue: 0,
    orders: 0,
    avgOrderValue: 0,
    lastUpdated: new Date().toLocaleString(),
  };

  return (
    <Container fluid>
      <h1 className="dashboard-title my-4">Admin Dashboardd</h1>

      {/* Analytics Overview */}
      <div className="analytics-section mb-4">
        <h2 className="section-title">
          <i className="fas fa-chart-line me-2"></i>
          Analytics Overview
        </h2>
        <Row>
          <Col md={4}>
            <div className="stat-card">
              <h3>Revenue</h3>
              <p className="stat-value">${analyticsData.revenue}</p>
              <span className="stat-change">↑ 0.0%</span>
            </div>
          </Col>
          <Col md={4}>
            <div className="stat-card">
              <h3>Orders</h3>
              <p className="stat-value">{analyticsData.orders}</p>
              <span className="stat-change">↑ 0.0%</span>
            </div>
          </Col>
          <Col md={4}>
            <div className="stat-card">
              <h3>Avg. Order Value</h3>
              <p className="stat-value">${analyticsData.avgOrderValue}</p>
              <span className="stat-change">↑ 0.0%</span>
            </div>
          </Col>
        </Row>
      </div>

      {/* Management Cards */}
      <Row>
        {/* User Management */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaUsers />
              </div>
              <Card.Title>User Management</Card.Title>
              <Card.Text>Manage system users and their roles.</Card.Text>
              <Link to="/users" className="btn btn-primary w-100">
                Manage Users
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">Admin access</Card.Footer>
          </Card>
        </Col>

        {/* Inventory Overview */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaWarehouse />
              </div>
              <Card.Title>Inventory Overview</Card.Title>
              <Card.Text>View and manage warehouse inventory.</Card.Text>
              <Link to="/inventory" className="btn btn-primary w-100">
                View Inventory
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">Admin access</Card.Footer>
          </Card>
        </Col>

        {/* Truck Management */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaTruck />
              </div>
              <Card.Title>Truck Management</Card.Title>
              <Card.Text>Manage trucks and their assignments.</Card.Text>
              <Link to="/trucks/manage" className="btn btn-primary w-100">
                Manage Trucks
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">Admin access</Card.Footer>
          </Card>
        </Col>

        {/* Route Planning */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaRoute />
              </div>
              <Card.Title>Route Planning</Card.Title>
              <Card.Text>Plan and manage delivery routes.</Card.Text>
              <Link to="/routes" className="btn btn-primary w-100">
                Manage Routes
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">Admin access</Card.Footer>
          </Card>
        </Col>

        {/* Warehouse Operations */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaIndustry />
              </div>
              <Card.Title>Warehouse Operations</Card.Title>
              <Card.Text>
                Monitor warehouse operations and stock levels.
              </Card.Text>
              <Link to="/operations" className="btn btn-primary w-100">
                View Operations
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">Admin access</Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
