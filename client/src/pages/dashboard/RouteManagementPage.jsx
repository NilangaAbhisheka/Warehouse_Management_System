import React, { useState, useEffect, useContext } from 'react';
import { 
  Container, Row, Col, Card, Table, Form, Button, 
  Spinner, Alert, Modal, Badge, ListGroup, InputGroup
} from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';
import './RouteManagementPage.css';

const RouteManagementPage = () => {
  const authContext = useContext(AuthContext);
  const { user } = authContext;

  // State variables
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(null);
  const [waypoints, setWaypoints] = useState([]);
  const [waypointFormData, setWaypointFormData] = useState({
    address: '',
    lat: '',
    lng: ''
  });
  
  const [formData, setFormData] = useState({
    name: '',
    startLocation: {
      address: '',
      coordinates: ['', '']
    },
    endLocation: {
      address: '',
      coordinates: ['', '']
    },
    description: ''
  });

  // Fetch data when component mounts
  useEffect(() => {
    if (user && (user.role === 'owner' || user.role === 'warehouse_manager' || user.role === 'admin')) {
      fetchRoutes();
    }
  }, [user]);

  // Fetch routes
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

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  // Handle coordinate changes
  const handleCoordinateChange = (locationKey, index, value) => {
    const newFormData = { ...formData };
    newFormData[locationKey].coordinates[index] = value;
    setFormData(newFormData);
  };

  // Handle waypoint form changes
  const handleWaypointChange = (e) => {
    setWaypointFormData({
      ...waypointFormData,
      [e.target.name]: e.target.value
    });
  };

  // Add waypoint
  const addWaypoint = () => {
    if (!waypointFormData.address || !waypointFormData.lat || !waypointFormData.lng) {
      return;
    }

    const newWaypoint = {
      address: waypointFormData.address,
      coordinates: [parseFloat(waypointFormData.lng), parseFloat(waypointFormData.lat)],
      type: 'Point'
    };

    setWaypoints([...waypoints, newWaypoint]);
    setWaypointFormData({
      address: '',
      lat: '',
      lng: ''
    });
  };

  // Remove waypoint
  const removeWaypoint = (index) => {
    const newWaypoints = [...waypoints];
    newWaypoints.splice(index, 1);
    setWaypoints(newWaypoints);
  };

  // Prepare data for API
  const prepareFormData = () => {
    return {
      name: formData.name,
      startLocation: {
        type: 'Point',
        coordinates: [
          parseFloat(formData.startLocation.coordinates[0]), 
          parseFloat(formData.startLocation.coordinates[1])
        ],
        address: formData.startLocation.address
      },
      endLocation: {
        type: 'Point',
        coordinates: [
          parseFloat(formData.endLocation.coordinates[0]), 
          parseFloat(formData.endLocation.coordinates[1])
        ],
        address: formData.endLocation.address
      },
      waypoints: waypoints,
      description: formData.description
    };
  };

  // Handle form submission for adding a route
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const routeData = prepareFormData();
      await axios.post('/api/routes', routeData);
      setShowAddModal(false);
      resetForm();
      fetchRoutes();
      setError(null);
    } catch (err) {
      console.error('Error adding route:', err);
      setError(err.response?.data?.error || 'Failed to add route. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle form submission for editing a route
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const routeData = prepareFormData();
      await axios.put(`/api/routes/${currentRoute._id}`, routeData);
      setShowEditModal(false);
      resetForm();
      fetchRoutes();
      setError(null);
    } catch (err) {
      console.error('Error updating route:', err);
      setError(err.response?.data?.error || 'Failed to update route. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete route
  const handleDelete = async () => {
    setLoading(true);
    
    try {
      await axios.delete(`/api/routes/${currentRoute._id}`);
      setShowDeleteModal(false);
      fetchRoutes();
      setError(null);
    } catch (err) {
      console.error('Error deleting route:', err);
      setError(err.response?.data?.error || 'Failed to delete route. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      startLocation: {
        address: '',
        coordinates: ['', '']
      },
      endLocation: {
        address: '',
        coordinates: ['', '']
      },
      description: ''
    });
    setWaypoints([]);
    setCurrentRoute(null);
  };

  // Open edit modal
  const openEditModal = (route) => {
    setCurrentRoute(route);
    setFormData({
      name: route.name,
      startLocation: {
        address: route.startLocation.address,
        coordinates: [
          route.startLocation.coordinates[0],
          route.startLocation.coordinates[1]
        ]
      },
      endLocation: {
        address: route.endLocation.address,
        coordinates: [
          route.endLocation.coordinates[0],
          route.endLocation.coordinates[1]
        ]
      },
      description: route.description || ''
    });
    setWaypoints(route.waypoints || []);
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (route) => {
    setCurrentRoute(route);
    setShowDeleteModal(true);
  };

  // Truncate text
  const truncateText = (text, length = 30) => {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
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

  // Render route form (used by both add and edit modals)
  const renderRouteForm = (isEdit = false, handleSubmit) => {
    return (
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Route Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter route name"
              required
            />
          </Form.Group>

          <h6 className="mt-4 mb-3">Start Location</h6>
          <Form.Group className="mb-3">
            <Form.Label>Address</Form.Label>
            <Form.Control
              type="text"
              name="startLocation.address"
              value={formData.startLocation.address}
              onChange={handleChange}
              placeholder="Enter start location address"
              required
            />
          </Form.Group>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Longitude</Form.Label>
                <Form.Control
                  type="number"
                  step="any"
                  value={formData.startLocation.coordinates[0]}
                  onChange={(e) => handleCoordinateChange('startLocation', 0, e.target.value)}
                  placeholder="Enter longitude"
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Latitude</Form.Label>
                <Form.Control
                  type="number"
                  step="any"
                  value={formData.startLocation.coordinates[1]}
                  onChange={(e) => handleCoordinateChange('startLocation', 1, e.target.value)}
                  placeholder="Enter latitude"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <h6 className="mt-4 mb-3">End Location</h6>
          <Form.Group className="mb-3">
            <Form.Label>Address</Form.Label>
            <Form.Control
              type="text"
              name="endLocation.address"
              value={formData.endLocation.address}
              onChange={handleChange}
              placeholder="Enter end location address"
              required
            />
          </Form.Group>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Longitude</Form.Label>
                <Form.Control
                  type="number"
                  step="any"
                  value={formData.endLocation.coordinates[0]}
                  onChange={(e) => handleCoordinateChange('endLocation', 0, e.target.value)}
                  placeholder="Enter longitude"
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Latitude</Form.Label>
                <Form.Control
                  type="number"
                  step="any"
                  value={formData.endLocation.coordinates[1]}
                  onChange={(e) => handleCoordinateChange('endLocation', 1, e.target.value)}
                  placeholder="Enter latitude"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <h6 className="mt-4 mb-3">Waypoints</h6>
          {waypoints.length > 0 && (
            <ListGroup className="mb-3">
              {waypoints.map((waypoint, index) => (
                <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center">
                  <div>
                    <div>{waypoint.address}</div>
                    <small className="text-muted">
                      Lon: {waypoint.coordinates[0]}, Lat: {waypoint.coordinates[1]}
                    </small>
                  </div>
                  <Button 
                    variant="outline-danger" 
                    size="sm"
                    onClick={() => removeWaypoint(index)}
                  >
                    Remove
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}

          <Card className="mb-3">
            <Card.Header>Add Waypoint</Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={waypointFormData.address}
                  onChange={handleWaypointChange}
                  placeholder="Enter waypoint address"
                />
              </Form.Group>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Longitude</Form.Label>
                    <Form.Control
                      type="number"
                      step="any"
                      name="lng"
                      value={waypointFormData.lng}
                      onChange={handleWaypointChange}
                      placeholder="Enter longitude"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Latitude</Form.Label>
                    <Form.Control
                      type="number"
                      step="any"
                      name="lat"
                      value={waypointFormData.lat}
                      onChange={handleWaypointChange}
                      placeholder="Enter latitude"
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Button 
                variant="secondary" 
                onClick={addWaypoint}
                disabled={!waypointFormData.address || !waypointFormData.lat || !waypointFormData.lng}
                className="w-100"
              >
                Add Waypoint
              </Button>
            </Card.Body>
          </Card>

          <Form.Group className="mb-3">
            <Form.Label>Description (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter route description"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => isEdit ? setShowEditModal(false) : setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? <Spinner animation="border" size="sm" /> : isEdit ? 'Update Route' : 'Add Route'}
          </Button>
        </Modal.Footer>
      </Form>
    );
  };

  return (
    <Container fluid className="route-management-container">
      <Row className="mb-4">
        <Col md={6}>
          <h1 className="page-title">Route Management</h1>
        </Col>
        <Col md={6} className="text-end">
          <Button 
            variant="primary" 
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="add-route-btn"
          >
            <i className="fas fa-plus-circle me-2"></i>
            Add New Route
          </Button>
        </Col>
      </Row>

      {/* Display errors */}
      {error && <Alert variant="danger">{error}</Alert>}

      {/* Loading spinner */}
      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      )}

      {/* Routes table */}
      {!loading && (
        <Card className="mb-4 routes-table-card">
          <Card.Header>Routes</Card.Header>
          <Card.Body className="p-0">
            {routes.length === 0 ? (
              <Alert variant="info" className="m-3">
                No routes found. Add a new route to get started.
              </Alert>
            ) : (
              <div className="table-responsive">
                <Table hover striped className="mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Start Location</th>
                      <th>End Location</th>
                      <th>Waypoints</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routes.map(route => (
                      <tr key={route._id}>
                        <td>{route.name}</td>
                        <td title={route.startLocation.address}>
                          {truncateText(route.startLocation.address)}
                        </td>
                        <td title={route.endLocation.address}>
                          {truncateText(route.endLocation.address)}
                        </td>
                        <td>{route.waypoints ? route.waypoints.length : 0} points</td>
                        <td title={route.description}>
                          {truncateText(route.description)}
                        </td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            className="me-2 action-btn"
                            onClick={() => openEditModal(route)}
                          >
                            <i className="fas fa-edit"></i> Edit
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            className="action-btn"
                            onClick={() => openDeleteModal(route)}
                          >
                            <i className="fas fa-trash-alt"></i> Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Add Route Modal */}
      <Modal 
        show={showAddModal} 
        onHide={() => setShowAddModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New Route</Modal.Title>
        </Modal.Header>
        {renderRouteForm(false, handleAddSubmit)}
      </Modal>

      {/* Edit Route Modal */}
      <Modal 
        show={showEditModal} 
        onHide={() => setShowEditModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Route</Modal.Title>
        </Modal.Header>
        {renderRouteForm(true, handleEditSubmit)}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete route "{currentRoute?.name}"? This action cannot be undone.
          {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={loading}>
            {loading ? <Spinner animation="border" size="sm" /> : 'Delete Route'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RouteManagementPage; 