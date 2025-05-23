import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Alert, Spinner, Form } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';
import './RouteMapPage.css';

const RouteMapPage = () => {
  const { user } = useContext(AuthContext);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState('all');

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
                      onChange={(e) => setSelectedRoute(e.target.value)}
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
                    {routes.filter(route => route._id === selectedRoute).map(route => (
                      <div key={route._id}>
                        <h6>{route.name}</h6>
                        <div className="detail-item">
                          <span className="detail-label">Start:</span>
                          <span className="detail-value">{route.startLocation.address}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">End:</span>
                          <span className="detail-value">{route.endLocation.address}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Waypoints:</span>
                          <span className="detail-value">{route.waypoints ? route.waypoints.length : 0}</span>
                        </div>
                        {route.description && (
                          <div className="detail-item">
                            <span className="detail-label">Description:</span>
                            <span className="detail-value">{route.description}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col md={9}>
            <Card className="map-card">
              <Card.Body>
                <div className="map-container">
                  <div className="map-placeholder">
                    <div className="text-center">
                      <i className="fas fa-map-marked-alt display-1 text-muted"></i>
                      <p className="mt-3">
                        Map integration requires Leaflet, Google Maps, or another mapping service.
                      </p>
                      <Alert variant="info">
                        To implement this map, you would need to:
                        <ul className="text-start mt-2">
                          <li>Install a mapping library like Leaflet or use Google Maps API</li>
                          <li>Initialize the map with proper API keys</li>
                          <li>Plot the routes using the coordinates from your route data</li>
                          <li>Add markers for start/end points and waypoints</li>
                          <li>Implement route visualization with line drawing between points</li>
                        </ul>
                      </Alert>
                    </div>
                  </div>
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