import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const OwnerDashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>Owner Dashboard</h1>
          <p className="lead">Welcome {user && user.name}</p>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Business Overview</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-chart-bar"></i>
              </div>
              <Card.Text>
                Key performance indicators and business metrics.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Financial Reports</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-dollar-sign"></i>
              </div>
              <Card.Text>
                Revenue, expenses, and profit reports.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>User Management</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-users"></i>
              </div>
              <Card.Text>
                Add, edit, and manage users and their roles.
              </Card.Text>
              <Link to="/users/manage" className="btn btn-primary w-100">Manage Users</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Employee Performance</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-user-tie"></i>
              </div>
              <Card.Text>
                Staff performance metrics and evaluations.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Inventory Analysis</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-boxes"></i>
              </div>
              <Card.Text>
                Inventory turnover and valuation reports.
              </Card.Text>
              <Link to="/inventory" className="btn btn-primary w-100">View Inventory</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Product Catalog</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-tags"></i>
              </div>
              <Card.Text>
                Browse and manage product information.
              </Card.Text>
              <Link to="/products/catalog" className="btn btn-primary w-100">View Catalog</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">All users</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default OwnerDashboard; 