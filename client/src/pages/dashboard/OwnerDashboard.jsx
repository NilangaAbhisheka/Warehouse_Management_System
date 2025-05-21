import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';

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
              <Card.Title>Strategic Planning</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-chess"></i>
              </div>
              <Card.Text>
                Business strategy and growth planning tools.
              </Card.Text>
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
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>System Settings</Card.Title>
              <div className="text-center dashboard-icon">
                <i className="fas fa-cogs"></i>
              </div>
              <Card.Text>
                Configure business and system settings.
              </Card.Text>
            </Card.Body>
            <Card.Footer>
              <small className="text-muted">Owner access</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default OwnerDashboard; 