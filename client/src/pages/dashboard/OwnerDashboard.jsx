import React, { useContext } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './OwnerDashboard.css';

const OwnerDashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="owner-dashboard-container">
      <Container>
        <Row className="mb-4">
          <Col>
            <h1 className="owner-dashboard-title">Owner Dashboard</h1>
            <p className="owner-dashboard-subtitle">Welcome back, {user && user.name}! Manage your business with confidence.</p>
          </Col>
        </Row>

        {/* Business & User Management */}
        <Row className="mb-3">
          <Col xs={12}>
            <h4 className="section-heading">Business Management</h4>
          </Col>
        </Row>
        <Row className="equal-height-row">
          <Col md={4} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Business Overview</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-chart-bar"></i>
                </div>
                <Card.Text>
                  Key performance indicators and comprehensive business metrics to track your success.
                </Card.Text>
                <Link to="/business/overview" className="btn btn-primary w-100">View Overview</Link>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>

          <Col md={4} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Product Insights</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-boxes"></i>
                </div>
                <Card.Text>
                  Analyze product performance, sales trends, and inventory movement.
                </Card.Text>
                <Link to="/business/product-insights" className="btn btn-primary w-100">View Insights</Link>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>

          <Col md={4} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Financial Report</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-file-invoice-dollar"></i>
                </div>
                <Card.Text>
                  Comprehensive financial analysis, revenue tracking, and detailed reporting insights.
                </Card.Text>
                <Link to="/business/financial-report" className="btn btn-primary w-100">View Report</Link>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>
        </Row>

        {/* Productivity Tools */}
        <Row className="mb-3 mt-4">
          <Col xs={12}>
            <h4 className="section-heading">Productivity Tools</h4>
          </Col>
        </Row>
        <Row className="equal-height-row productivity-tools">
          <Col md={6} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Owner Calendar</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <Card.Text>
                  Schedule important meetings, events, and strategic planning sessions efficiently.
                </Card.Text>
                <Link to="/calendar" className="btn btn-primary w-100">View Calendar</Link>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>
          <Col md={6} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Task Board</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-tasks"></i>
                </div>
                <Card.Text>
                  Assign, monitor, and track tasks across departments with real-time progress updates.
                </Card.Text>
                <Link to="/tasks" className="btn btn-primary w-100">View Tasks</Link>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>
        </Row>

        {/* Logistics Management */}
        <Row className="mb-3 mt-4">
          <Col xs={12}>
            <h4 className="section-heading">Logistics Management</h4>
          </Col>
        </Row>
        <Row className="equal-height-row logistics-section">
          <Col md={6} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Truck & Route Management</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-truck-loading"></i>
                </div>
                <Card.Text>
                  Efficiently manage your entire fleet and optimize delivery routes for maximum efficiency.
                </Card.Text>
                <div className="d-flex">
                  <Link to="/trucks/manage" className="btn btn-primary me-2 flex-grow-1">
                    <i className="fas fa-truck me-1"></i> Manage Trucks
                  </Link>
                  <Link to="/routes/manage" className="btn btn-primary flex-grow-1">
                    <i className="fas fa-route me-1"></i> Manage Routes
                  </Link>
                </div>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>
          <Col md={6} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Distribution Reports</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-map-marked-alt"></i>
                </div>
                <Card.Text>
                  Detailed truck-wise distribution analysis and comprehensive route performance analytics.
                </Card.Text>
                <div className="d-flex">
                  <Link to="/distribution/trucks" className="btn btn-primary me-2 flex-grow-1">
                    <i className="fas fa-truck me-1"></i> Truck Distribution
                  </Link>
                  <Link to="/distribution/map" className="btn btn-primary flex-grow-1">
                    <i className="fas fa-map me-1"></i> Route Map
                  </Link>
                </div>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>
        </Row>

        {/* Inventory Management */}
        <Row className="mb-3 mt-4">
          <Col xs={12}>
            <h4 className="section-heading">Inventory Management</h4>
          </Col>
        </Row>
        <Row className="equal-height-row inventory-section">
          <Col md={6} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Inventory Analysis</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-boxes"></i>
                </div>
                <Card.Text>
                  Complete inventory turnover analysis, stock valuation, and comprehensive reporting tools.
                </Card.Text>
                <Link to="/inventory" className="btn btn-primary w-100">View Inventory</Link>
              </Card.Body>
              <Card.Footer>
                <small className="text-muted">Owner access</small>
              </Card.Footer>
            </Card>
          </Col>
          <Col md={6} className="equal-height-col">
            <Card className="dashboard-card">
              <Card.Body>
                <Card.Title>Product Catalog</Card.Title>
                <div className="dashboard-icon">
                  <i className="fas fa-tags"></i>
                </div>
                <Card.Text>
                  Browse, search, and manage your complete product information and inventory details.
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
    </div>
  );
};

export default OwnerDashboard;
