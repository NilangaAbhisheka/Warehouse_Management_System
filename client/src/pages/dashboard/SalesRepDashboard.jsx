import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/auth/AuthContext';
import { Container, Row, Col, Card, Button, Alert, Badge, Spinner, Modal, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import MapView from '../../components/dashboard/MapView';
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
        if (err.response?.status === 401 || err.response?.status === 403) {
          setError('You need to be logged in as a sales representative to access this page');
        } else if (err.response?.status === 404) {
          setError('No truck or route assignment found for today.');
          setTodayAssignment({});
        } else {
          setError('Error fetching today\'s assignment');
        }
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
        if (err.response?.status === 401 || err.response?.status === 403) {
          console.log('Authentication required for sales summary');
        } else if (err.response?.status === 404) {
          setSalesSummary({ productsOut: 0, productsSold: 0, productsReturned: 0, returnPercentage: 0 });
        }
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
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6><strong>Truck:</strong> {todayAssignment?.truck?.truckNumber || 'Not Assigned'}</h6>
                      <h6><strong>Route:</strong> {todayAssignment?.route?.name || 'Not Assigned'}</h6>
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
                          disabled={!todayAssignment?.truck || !todayAssignment?.route}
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
                      ) : null}
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Route Map Section */}
          {todayAssignment?.route && (
            <Row className="mb-4">
              <Col>
                <Card>
                  <Card.Header className="bg-primary text-white">
                    <h5 className="mb-0">Assigned Route Map</h5>
                  </Card.Header>
                  <Card.Body>
                    <MapView 
                      routeData={todayAssignment.route}
                      completedRouteData={salesDayEnded ? todayAssignment.route : null}
                    />
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}

          {/* Sales Summary Section */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Today's Sales Summary</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={3}>
                      <div className="text-center">
                        <h6>Products Out</h6>
                        <h3>{salesSummary.productsOut}</h3>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="text-center">
                        <h6>Products Sold</h6>
                        <h3>{salesSummary.productsSold}</h3>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="text-center">
                        <h6>Products Returned</h6>
                        <h3>{salesSummary.productsReturned}</h3>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="text-center">
                        <h6>Return Rate</h6>
                        <h3>{salesSummary.returnPercentage}%</h3>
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
        </Container>

        {/* End of Day Summary Modal */}
        <Modal show={showSummaryModal} onHide={handleCloseSummaryModal}>
          <Modal.Header closeButton>
            <Modal.Title>End of Day Summary</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {endDaySummary && (
              <Table striped bordered hover>
                <tbody>
                  <tr>
                    <td>Total Products Out</td>
                    <td>{endDaySummary.productsOut}</td>
                  </tr>
                  <tr>
                    <td>Total Products Sold</td>
                    <td>{endDaySummary.productsSold}</td>
                  </tr>
                  <tr>
                    <td>Total Products Returned</td>
                    <td>{endDaySummary.productsReturned}</td>
                  </tr>
                  <tr>
                    <td>Return Rate</td>
                    <td>{endDaySummary.returnPercentage}%</td>
                  </tr>
                </tbody>
              </Table>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseSummaryModal}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
};

export default SalesRepDashboard; 