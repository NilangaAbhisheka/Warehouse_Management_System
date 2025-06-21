import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { AuthContext } from '../context/auth/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // If already authenticated, redirect to appropriate dashboard
    if (isAuthenticated && user) {
      switch (user.role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'owner':
          navigate('/owner/dashboard');
          break;
        case 'warehouse_manager':
          navigate('/manager/dashboard');
          break;
        case 'sales_rep':
          navigate('/sales/dashboard');
          break;
        default:
          navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <Container>
      <Row className="my-5">
        <Col md={12} className="text-center">
          <h1>Warehouse Management System</h1>
          <p className="lead">
            Efficiently manage your snack product inventory, orders, and sales
          </p>
        </Col>
      </Row>

      <Row className="my-5">
        <Col md={4} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-boxes mb-3" style={{ fontSize: '3rem', color: 'var(--primary-color)' }}></i>
              <Card.Title>Inventory Management</Card.Title>
              <Card.Text>
                Track stock levels, manage products, and handle replenishment automatically.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-shopping-cart mb-3" style={{ fontSize: '3rem', color: 'var(--primary-color)' }}></i>
              <Card.Title>Order Processing</Card.Title>
              <Card.Text>
                Streamline your order fulfillment process from creation to delivery.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-chart-line mb-3" style={{ fontSize: '3rem', color: 'var(--primary-color)' }}></i>
              <Card.Title>Analytics & Reporting</Card.Title>
              <Card.Text>
                Gain insights with comprehensive reports and sales analytics.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="my-5">
        <Col md={12} className="text-center">
          {!isAuthenticated ? (
            <div>
              
              <Link to="/login">
                <Button className="orange-outline-btn" style={{ borderColor: 'var(--primary-color)', color: 'var(--primary-color)', backgroundColor: '#fff' }} size="lg">
                  Login
                </Button>
              </Link>
            </div>
          ) : (
            <Link to="/dashboard">
              <Button style={{ backgroundColor: 'var(--primary-color)', borderColor: 'var(--primary-color)' }} size="lg">
                Go to Dashboard
              </Button>
            </Link>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Home; 