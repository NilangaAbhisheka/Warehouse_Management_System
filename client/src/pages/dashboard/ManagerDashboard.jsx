import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const ManagerDashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>Warehouse Manager Dashboard</h1>
          <p className="lead">Welcome {user && user.name}</p>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Link to="/inventory" className="text-decoration-none">
            <Card className="dashboard-card h-100">
              <Card.Body>
                <Card.Title>Inventory Management</Card.Title>
                <div className="text-center dashboard-icon">
                  <i className="fas fa-boxes"></i>
                </div>
                <Card.Text>
                  Manage inventory levels and stock items.
                </Card.Text>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Manager access</small>
              </Card.Footer>
            </Card>
          </Link>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Stock Transfers</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-exchange-alt"></i>
              </div>
              <Card.Text>
                Manage transfers between storage locations.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Manager access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Receiving</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-truck-loading"></i>
              </div>
              <Card.Text>
                Process incoming shipments and deliveries.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Manager access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Order Fulfillment</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-clipboard-check"></i>
              </div>
              <Card.Text>
                Process and fulfill customer orders.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Manager access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Inventory Reports</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-chart-pie"></i>
              </div>
              <Card.Text>
                View and generate inventory reports.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Manager access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Staff Management</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-users-cog"></i>
              </div>
              <Card.Text>
                Manage warehouse staff and assignments.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Manager access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ManagerDashboard; 