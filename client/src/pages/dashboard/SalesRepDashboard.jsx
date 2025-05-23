import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import axios from 'axios';
import './ManagerDashboard.css';

const SalesRepDashboard = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [todayAssignment, setTodayAssignment] = useState(null);
  const [salesSummary, setSalesSummary] = useState({
    productsOut: 0,
    productsSold: 0,
    productsReturned: 0,
    returnPercentage: 0
  });
  const [salesDayStarted, setSalesDayStarted] = useState(false);
  const [salesDayEnded, setSalesDayEnded] = useState(false);

  useEffect(() => {
    const fetchTodayAssignment = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/sales/today-assignment');
        setTodayAssignment(res.data);
        setSalesDayStarted(res.data.truckLoad?.status === 'in-progress');
        setSalesDayEnded(res.data.truckLoad?.status === 'completed');
        setLoading(false);
      } catch (err) {
        setError('Error fetching today\'s assignment');
        setLoading(false);
      }
    };

    const fetchSalesSummary = async () => {
      try {
        const res = await axios.get('/api/sales/summary');
        setSalesSummary(res.data);
      } catch (err) {
        console.error('Error fetching sales summary:', err);
      }
    };

    fetchTodayAssignment();
    fetchSalesSummary();
  }, []);

  const handleStartDay = async () => {
    try {
      const res = await axios.post('/api/sales/start-day');
      setTodayAssignment(prev => ({
        ...prev,
        truckLoad: {
          ...prev.truckLoad,
          status: 'in-progress',
          startTime: new Date()
        }
      }));
      setSalesDayStarted(true);
    } catch (err) {
      setError('Failed to start sales day');
    }
  };

  const handleEndDay = async () => {
    try {
      const res = await axios.post('/api/sales/end-day');
      setTodayAssignment(prev => ({
        ...prev,
        truckLoad: {
          ...prev.truckLoad,
          status: 'completed',
          endTime: new Date()
        }
      }));
      setSalesDayEnded(true);
    } catch (err) {
      setError('Failed to end sales day');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <SalesRepSidebar />
        </div>
        <div className="content-container d-flex justify-content-center align-items-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <SalesRepSidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>Sales Representative Dashboard</h1>
              <p className="lead">Welcome {user && user.name}</p>
              {error && <Alert variant="danger">{error}</Alert>}
            </Col>
          </Row>

          {/* Today's Assignment Section */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Today's Assigned Route & Truck</h5>
                </Card.Header>
                <Card.Body>
                  {todayAssignment ? (
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6><strong>Truck:</strong> {todayAssignment.truck?.truckNumber || 'Not Assigned'}</h6>
                        <h6><strong>Route:</strong> {todayAssignment.route?.name || 'Not Assigned'}</h6>
                        <Link to="/products/out" className="btn btn-sm btn-outline-primary mt-2">
                          View Products Out <Badge bg="secondary">{salesSummary.productsOut} items</Badge>
                        </Link>
                      </div>
                      <div>
                        {!salesDayStarted && !salesDayEnded ? (
                          <Button 
                            variant="success" 
                            size="lg"
                            onClick={handleStartDay}
                            disabled={!todayAssignment.truck || !todayAssignment.route}
                          >
                            <i className="fas fa-play me-2"></i> Start Sales Day
                          </Button>
                        ) : salesDayStarted && !salesDayEnded ? (
                          <Button 
                            variant="danger" 
                            size="lg"
                            onClick={handleEndDay}
                          >
                            <i className="fas fa-stop me-2"></i> End Sales Day
                          </Button>
                        ) : (
                          <Badge bg="success" className="p-3">Sales Day Completed</Badge>
                        )}
                      </div>
                    </div>
                  ) : (
                    <Alert variant="warning">
                      No assignments for today. Please contact your manager.
                    </Alert>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Sales Summary Section */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header className="bg-info text-white">
                  <h5 className="mb-0">Sales Summary</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={3} className="mb-3 mb-md-0">
                      <div className="text-center p-3 border rounded">
                        <i className="fas fa-boxes fa-2x mb-2 text-primary"></i>
                        <h4>{salesSummary.productsOut}</h4>
                        <p className="mb-0">Products Out</p>
                      </div>
                    </Col>
                    <Col md={3} className="mb-3 mb-md-0">
                      <div className="text-center p-3 border rounded">
                        <i className="fas fa-shopping-cart fa-2x mb-2 text-success"></i>
                        <h4>{salesSummary.productsSold}</h4>
                        <p className="mb-0">Products Sold</p>
                      </div>
                    </Col>
                    <Col md={3} className="mb-3 mb-md-0">
                      <div className="text-center p-3 border rounded">
                        <i className="fas fa-undo-alt fa-2x mb-2 text-warning"></i>
                        <h4>{salesSummary.productsReturned}</h4>
                        <p className="mb-0">Products Returned</p>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="text-center p-3 border rounded">
                        <i className="fas fa-percentage fa-2x mb-2 text-danger"></i>
                        <h4>{salesSummary.returnPercentage}%</h4>
                        <p className="mb-0">Return Percentage</p>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Quick Actions Section */}
          <Row>
            <Col md={6} className="mb-4">
              <Card className="h-100">
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">Sales Actions</h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-grid gap-3">
                    <Link to="/sales/live" className="btn btn-primary btn-lg">
                      <i className="fas fa-cash-register me-2"></i> Live Sales Entry
                    </Link>
                    <Link to="/sales/returns" className="btn btn-warning btn-lg">
                      <i className="fas fa-undo-alt me-2"></i> Product Returns
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} className="mb-4">
              <Card className="h-100">
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Reports & Products</h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-grid gap-3">
                    <Link to="/products/out" className="btn btn-info btn-lg">
                      <i className="fas fa-truck-loading me-2"></i> View Products Out
                    </Link>
                    <Link to="/sales/history" className="btn btn-secondary btn-lg">
                      <i className="fas fa-history me-2"></i> Sales History
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default SalesRepDashboard; 