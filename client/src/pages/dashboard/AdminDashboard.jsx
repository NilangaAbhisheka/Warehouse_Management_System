import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';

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
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Admin access only</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>System Configuration</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-cogs"></i>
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
              <Card.Title>Audit Logs</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-clipboard-list"></i>
              </div>
              <Card.Text>
                View system logs and user activity.
              </Card.Text>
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
              <Card.Title>Warehouse Management</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-warehouse"></i>
              </div>
              <Card.Text>
                Manage warehouse locations and settings.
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
              <Card.Title>Reports</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-chart-bar"></i>
              </div>
              <Card.Text>
                View and generate system-wide reports.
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
              <Card.Title>Backup & Restore</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-database"></i>
              </div>
              <Card.Text>
                Manage system backups and restore points.
              </Card.Text>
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