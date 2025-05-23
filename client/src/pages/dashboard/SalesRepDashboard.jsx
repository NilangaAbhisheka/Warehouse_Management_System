import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card, Button, Alert, Badge, Spinner, Modal, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import axios from 'axios';
import './ManagerDashboard.css';

const SalesRepDashboard = () => {
  const { user, token } = useContext(AuthContext);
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
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [endDaySummary, setEndDaySummary] = useState(null);

  // Set auth token for axios requests
  const setAuthToken = () => {
    if (token) {
      axios.defaults.headers.common['x-auth-token'] = token;
    } else {
      delete axios.defaults.headers.common['x-auth-token'];
    }
  };

  useEffect(() => {
    const fetchTodayAssignment = async () => {
      try {
        setLoading(true);
        setAuthToken();
        const res = await axios.get('/api/sales/today-assignment');
        setTodayAssignment(res.data);
        setSalesDayStarted(res.data.truckLoad?.status === 'in-progress');
        setSalesDayEnded(res.data.truckLoad?.status === 'completed');
        setLoading(false);
      } catch (err) {
        console.error('Error fetching today\'s assignment:', err);
        setError('Error fetching today\'s assignment');
        setLoading(false);
      }
    };

    const fetchSalesSummary = async () => {
      try {
        setAuthToken();
        const res = await axios.get('/api/sales/summary');
        setSalesSummary(res.data);
      } catch (err) {
        console.error('Error fetching sales summary:', err);
      }
    };

    fetchTodayAssignment();
    fetchSalesSummary();
  }, [token]);

  const handleStartDay = async () => {
    try {
      setAuthToken();
      const res = await axios.post('/api/sales/start-day');
      setTodayAssignment(prev => ({
        ...prev,
        truckLoad: res.data
      }));
      setSalesDayStarted(true);
    } catch (err) {
      console.error('Failed to start sales day:', err);
      setError('Failed to start sales day');
    }
  };

  const handleEndDay = async () => {
    try {
      setAuthToken();
      const res = await axios.post('/api/sales/end-day');
      setTodayAssignment(prev => ({
        ...prev,
        truckLoad: res.data.truckLoad
      }));
      setSalesDayEnded(true);
      
      // Save and show the sales summary
      setEndDaySummary(res.data.salesSummary);
      setShowSummaryModal(true);
    } catch (err) {
      console.error('Failed to end sales day:', err);
      setError('Failed to end sales day');
    }
  };

  // Close the modal
  const handleCloseSummaryModal = () => {
    setShowSummaryModal(false);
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
                          <div>
                            <Badge bg="success" className="p-3 mb-2 d-block">Sales Day Completed</Badge>
                            <Button 
                              variant="outline-secondary" 
                              size="sm"
                              onClick={handleStartDay}
                              className="mt-2"
                            >
                              Restart Sales Day (Dev Mode)
                            </Button>
                          </div>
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
          <Row className="mb-4">
            <Col md={12}>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/sales/truckloads" className="btn btn-primary">
                  <i className="fas fa-truck-loading me-2"></i> My Truck Loads
                </Link>
                <Link to="/sales/live" className="btn btn-primary btn-lg">
                  <i className="fas fa-cash-register me-2"></i> Live Sales Entry
                </Link>
                <Link to="/sales/returns" className="btn btn-warning btn-lg">
                  <i className="fas fa-undo-alt me-2"></i> Product Returns
                </Link>
              </div>
            </Col>
          </Row>

          {/* Reports Section */}
          <Row>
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

          {/* Sales Summary Modal */}
          <Modal
            show={showSummaryModal}
            onHide={handleCloseSummaryModal}
            size="lg"
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>Sales Day Summary</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {endDaySummary && (
                <div>
                  <Alert variant="success">
                    <h4>Sales Day Completed!</h4>
                    <p>Here's a summary of your sales for the day:</p>
                  </Alert>
                  
                  <Row className="mb-4">
                    <Col md={6}>
                      <h5>Route Information</h5>
                      <p><strong>Route:</strong> {endDaySummary.route?.name}</p>
                      <p><strong>Truck:</strong> {endDaySummary.truck}</p>
                      <p><strong>Date:</strong> {new Date(endDaySummary.date).toLocaleDateString()}</p>
                    </Col>
                    
                    <Col md={6}>
                      <h5>Sales Statistics</h5>
                      <p><strong>Products Out:</strong> {endDaySummary.productsOut}</p>
                      <p><strong>Products Sold:</strong> {endDaySummary.productsSold}</p>
                      <p><strong>Products Returned:</strong> {endDaySummary.productsReturned}</p>
                      <p><strong>Return Rate:</strong> {endDaySummary.returnPercentage}%</p>
                      <p><strong>Total Revenue:</strong> ${endDaySummary.totalRevenue.toFixed(2)}</p>
                    </Col>
                  </Row>
                  
                  <h5 className="mb-3">Sales by Product</h5>
                  <Table striped bordered hover responsive className="mb-4">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Quantity Sold</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {endDaySummary.salesByProduct.map((product, index) => (
                        <tr key={index}>
                          <td>{product.productName}</td>
                          <td>{product.productCategory}</td>
                          <td>{product.quantity} {product.productUnit}</td>
                          <td>${product.revenue.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  
                  <h5 className="mb-3">Returns by Reason</h5>
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Reason</th>
                        <th>Quantity</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Damaged</td>
                        <td>{endDaySummary.returnsByReason.damaged}</td>
                      </tr>
                      <tr>
                        <td>Expired</td>
                        <td>{endDaySummary.returnsByReason.expired}</td>
                      </tr>
                      <tr>
                        <td>Excess</td>
                        <td>{endDaySummary.returnsByReason.excess}</td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="primary" onClick={handleCloseSummaryModal}>
                Close
              </Button>
              <Link to="/sales/history" className="btn btn-success">
                View Sales History
              </Link>
            </Modal.Footer>
          </Modal>
        </Container>
      </div>
    </div>
  );
};

export default SalesRepDashboard; 