import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Alert, Spinner, Form } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';
import MapView from '../../components/dashboard/MapView';
import './RouteMapPage.css';

const RouteMapPage = () => {
  const { user } = useContext(AuthContext);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState('all');
  const [selectedRouteData, setSelectedRouteData] = useState(null);

  useEffect(() => {
    if (user && (user.role === 'owner' || user.role === 'warehouse_manager' || user.role === 'admin')) {
      fetchRoutes();
    }
  }, [user]);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/routes');
      setRoutes(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching routes:', err);
      setError('Failed to load routes. Please try again later.');
      setLoading(false);
    }
  };

  const handleRouteSelect = async (routeId) => {
    setSelectedRoute(routeId);
    if (routeId === 'all') {
      setSelectedRouteData(null);
    } else {
      try {
        const res = await axios.get(`/api/routes/${routeId}`);
        setSelectedRouteData(res.data.data);
      } catch (err) {
        console.error('Error fetching route details:', err);
        setError('Failed to load route details. Please try again later.');
      }
    }
  };

  // Check permission
  if (!user || (user.role !== 'owner' && user.role !== 'warehouse_manager' && user.role !== 'admin')) {
    return (
      <Container>
        <Alert variant="danger">
          You do not have permission to access this page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="route-map-container">
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">Route Map</h1>
          <p className="text-muted">View and analyze all active delivery routes</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      ) : (
        <Row>
          <Col md={3} className="mb-4">
            <Card className="filter-card">
              <Card.Header>Filter Routes</Card.Header>
              <Card.Body>
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Select Route</Form.Label>
                    <Form.Select 
                      value={selectedRoute} 
                      onChange={(e) => handleRouteSelect(e.target.value)}
                    >
                      <option value="all">All Routes</option>
                      {routes.map(route => (
                        <option key={route._id} value={route._id}>{route.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Form>
                <div className="route-stats mt-4">
                  <h6>Route Statistics</h6>
                  <div className="stat-item">
                    <span className="stat-label">Total Routes:</span>
                    <span className="stat-value">{routes.length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Active Routes:</span>
                    <span className="stat-value">{routes.length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Total Waypoints:</span>
                    <span className="stat-value">
                      {routes.reduce((total, route) => total + (route.waypoints ? route.waypoints.length : 0), 0)}
                    </span>
                  </div>
                </div>
              </Card.Body>
            </Card>

            <Card className="mt-3">
              <Card.Header>Route Details</Card.Header>
              <Card.Body>
                {selectedRoute === 'all' ? (
                  <Alert variant="info">Select a specific route to view details</Alert>
                ) : (
                  <div className="route-details">
                    {selectedRouteData && (
                      <div>
                        <h6>{selectedRouteData.name}</h6>
                        <div className="detail-item">
                          <span className="detail-label">Start:</span>
                          <span className="detail-value">{selectedRouteData.startLocation.address}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">End:</span>
                          <span className="detail-value">{selectedRouteData.endLocation.address}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Waypoints:</span>
                          <span className="detail-value">{selectedRouteData.waypoints ? selectedRouteData.waypoints.length : 0}</span>
                        </div>
                        {selectedRouteData.description && (
                          <div className="detail-item">
                            <span className="detail-label">Description:</span>
                            <span className="detail-value">{selectedRouteData.description}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={9}>
            <Card className="map-card">
              <Card.Body>
                <div className="map-container">
                  {selectedRoute === 'all' ? (
                    <div className="text-center py-5">
                      <i className="fas fa-map-marked-alt display-1 text-muted"></i>
                      <p className="mt-3">Please select a route to view on the map</p>
                    </div>
                  ) : (
                    selectedRouteData && <MapView routeData={selectedRouteData} />
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default RouteMapPage; 