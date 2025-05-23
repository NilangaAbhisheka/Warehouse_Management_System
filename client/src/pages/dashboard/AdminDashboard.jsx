import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaCogs, FaHistory, FaServer } from 'react-icons/fa';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>Admin Dashboard</h1>
          <p className="lead">Welcome {user && user.name}</p>
        </Col>
      </Row>

      <Row>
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
              <small className="text-muted">Admin access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>System Configuration</Card.Title>
              <div className="text-center dashboard-icon">
                <FaCogs className="fa-2x" />
              </div>
              <Card.Text>
                Configure system settings and permissions.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Admin access only</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Inventory Overview</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-boxes"></i>
              </div>
              <Card.Text>
                View and manage warehouse inventory.
              </Card.Text>
              <Link to="/inventory" className="btn btn-primary w-100">View Inventory</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Admin access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Analytics Dashboard</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <Card.Text>
                View business performance metrics and KPIs.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Admin access</small>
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
                Browse and manage the product catalog.
              </Card.Text>
              <Link to="/products/catalog" className="btn btn-primary w-100">View Catalog</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">All users</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>System Activity Logs</Card.Title>
              <div className="text-center dashboard-icon">
                <FaHistory className="fa-2x" />
              </div>
              <Card.Text>
                Monitor login attempts, product changes, and user activities.
              </Card.Text>
              <Link to="/logs" className="btn btn-primary w-100">View Logs</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Admin access only</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>System Management</Card.Title>
              <div className="text-center dashboard-icon">
                <FaServer className="fa-2x" />
              </div>
              <Card.Text>
                Monitor server health and manage database backups.
              </Card.Text>
              <Link to="/system/manage" className="btn btn-primary w-100">Manage System</Link>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Admin access only</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard; 