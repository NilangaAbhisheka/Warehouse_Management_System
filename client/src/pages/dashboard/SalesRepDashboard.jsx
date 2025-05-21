import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const SalesRepDashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>Sales Representative Dashboard</h1>
          <p className="lead">Welcome {user && user.name}</p>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>New Order</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-cart-plus"></i>
              </div>
              <Card.Text>
                Create new customer orders.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Sales Rep access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>My Orders</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-list-alt"></i>
              </div>
              <Card.Text>
                View and manage your orders.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Sales Rep access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Customer Management</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-user-friends"></i>
              </div>
              <Card.Text>
                Manage your customer accounts.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Sales Rep access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Link to="/products/catalog" className="text-decoration-none">
            <Card className="dashboard-card h-100">
              <Card.Body>
                <Card.Title>Products Catalog</Card.Title>
                <div className="text-center dashboard-icon">
                  <i className="fas fa-tags"></i>
                </div>
                <Card.Text>
                  Browse available products and stock.
                </Card.Text>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Sales Rep access</small>
              </Card.Footer>
            </Card>
          </Link>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Sales Reports</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <Card.Text>
                View your sales performance.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Sales Rep access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Returns</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-undo-alt"></i>
              </div>
              <Card.Text>
                Process customer returns and refunds.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Sales Rep access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SalesRepDashboard; 