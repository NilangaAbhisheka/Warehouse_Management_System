import React, { useState, useEffect, useContext } from 'react';
import { 
  Container, Row, Col, Card, Table, Form, Button, 
  Spinner, Alert, Modal, Badge
} from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';
import './TruckManagementPage.css';

const TruckManagementPage = () => {
  const authContext = useContext(AuthContext);
  const { user } = authContext;

  // State variables
  const [trucks, setTrucks] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [salesReps, setSalesReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentTruck, setCurrentTruck] = useState(null);
  const [formData, setFormData] = useState({
    truckNumber: '',
    routeId: '',
    salesRepId: '',
    status: 'active'
  });

  // Fetch data when component mounts
  useEffect(() => {
    if (user && (user.role === 'owner' || user.role === 'warehouse_manager' || user.role === 'admin')) {
      fetchTrucks();
      fetchRoutes();
      fetchSalesReps();
    }
  }, [user]);

  // Fetch trucks
  const fetchTrucks = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/trucks');
      setTrucks(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching trucks:', err);
      setError('Failed to load trucks. Please try again later.');
      setLoading(false);
    }
  };

  // Fetch routes
  const fetchRoutes = async () => {
    try {
      const res = await axios.get('/api/routes');
      setRoutes(res.data.data);
    } catch (err) {
      console.error('Error fetching routes:', err);
      setError('Failed to load routes. Please try again later.');
    }
  };

  // Fetch sales representatives
  const fetchSalesReps = async () => {
    try {
      const res = await axios.get('/api/users/sales-reps');
      if (res.data && res.data.data) {
        setSalesReps(res.data.data);
      } else {
        // Fallback if the endpoint doesn't return proper format
        setSalesReps([]);
        console.warn('Sales representatives endpoint returned unexpected format');
      }
    } catch (err) {
      console.error('Error fetching sales representatives:', err);
      // Don't set global error - just log it and continue with empty array
      setSalesReps([]);
      
      // If we get a 403 error, it's likely a permissions issue
      if (err.response && err.response.status === 403) {
        console.warn('Permission denied to fetch sales representatives - continuing with limited functionality');
      }
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle form submission for adding a truck
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post('/api/trucks', formData);
      setShowAddModal(false);
      resetForm();
      fetchTrucks();
      setError(null);
    } catch (err) {
      console.error('Error adding truck:', err);
      setError(err.response?.data?.error || 'Failed to add truck. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle form submission for editing a truck
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.put(`/api/trucks/${currentTruck._id}`, formData);
      setShowEditModal(false);
      resetForm();
      fetchTrucks();
      setError(null);
    } catch (err) {
      console.error('Error updating truck:', err);
      setError(err.response?.data?.error || 'Failed to update truck. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete truck
  const handleDelete = async () => {
    setLoading(true);
    
    try {
      await axios.delete(`/api/trucks/${currentTruck._id}`);
      setShowDeleteModal(false);
      fetchTrucks();
      setError(null);
    } catch (err) {
      console.error('Error deleting truck:', err);
      setError(err.response?.data?.error || 'Failed to delete truck. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      truckNumber: '',
      routeId: '',
      salesRepId: '',
      status: 'active'
    });
    setCurrentTruck(null);
  };

  // Open edit modal
  const openEditModal = (truck) => {
    setCurrentTruck(truck);
    setFormData({
      truckNumber: truck.truckNumber,
      routeId: truck.routeId?._id || '',
      salesRepId: truck.salesRepId?._id || '',
      status: truck.status
    });
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (truck) => {
    setCurrentTruck(truck);
    setShowDeleteModal(true);
  };

  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge bg="success">Active</Badge>;
      case 'maintenance':
        return <Badge bg="warning">Maintenance</Badge>;
      case 'inactive':
        return <Badge bg="secondary">Inactive</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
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
  
  // Function to get sales rep's name by ID
  const getSalesRepNameById = (id) => {
    const salesRep = salesReps.find(rep => rep._id === id);
    return salesRep ? salesRep.name : 'Unknown';
  };

  return (
    <Container fluid className="truck-management-container">
      <Row className="mb-4">
        <Col md={6}>
          <h1 className="page-title">Truck Management</h1>
        </Col>
        <Col md={6} className="text-end">
          <Button 
            variant="primary" 
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="add-truck-btn"
          >
            <i className="fas fa-plus-circle me-2"></i>
            Add New Truck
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

      {/* Trucks table */}
      {!loading && (
        <Card className="mb-4 trucks-table-card">
          <Card.Header>Trucks</Card.Header>
          <Card.Body className="p-0">
            {trucks.length === 0 ? (
              <Alert variant="info" className="m-3">
                No trucks found. Add a new truck to get started.
              </Alert>
            ) : (
              <div className="table-responsive">
                <Table hover striped className="mb-0">
                  <thead>
                    <tr>
                      <th>Truck Number</th>
                      <th>Route</th>
                      <th>Sales Representative</th>
                      <th>Status</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trucks.map(truck => (
                      <tr key={truck._id}>
                        <td>{truck.truckNumber}</td>
                        <td>{truck.routeId?.name || 'N/A'}</td>
                        <td>{truck.salesRepId?.name || 'N/A'}</td>
                        <td>{getStatusBadge(truck.status)}</td>
                        <td>{new Date(truck.createdAt).toLocaleDateString()}</td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            className="me-2 action-btn"
                            onClick={() => openEditModal(truck)}
                          >
                            <i className="fas fa-edit"></i> Edit
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            className="action-btn"
                            onClick={() => openDeleteModal(truck)}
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

      {/* Add Truck Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Truck</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Truck Number</Form.Label>
              <Form.Control
                type="text"
                name="truckNumber"
                value={formData.truckNumber}
                onChange={handleChange}
                placeholder="Enter truck number"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Route</Form.Label>
              <Form.Select
                name="routeId"
                value={formData.routeId}
                onChange={handleChange}
                required
              >
                <option value="">Select a route</option>
                {routes.map(route => (
                  <option key={route._id} value={route._id}>{route.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Sales Representative</Form.Label>
              {salesReps.length > 0 ? (
                <Form.Select
                  name="salesRepId"
                  value={formData.salesRepId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a sales representative</option>
                  {salesReps.map(rep => (
                    <option key={rep._id} value={rep._id}>{rep.name}</option>
                  ))}
                </Form.Select>
              ) : (
                <>
                  <Form.Control
                    type="text"
                    disabled
                    value="Sales representatives not available"
                    className="mb-2"
                  />
                  <small className="text-muted">
                    You don't have permission to view sales representatives. 
                    Please enter the ID manually or contact an administrator.
                  </small>
                  <Form.Control
                    type="text"
                    name="salesRepId"
                    value={formData.salesRepId}
                    onChange={handleChange}
                    placeholder="Enter sales rep ID"
                    className="mt-2"
                    required
                  />
                </>
              )}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Add Truck'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Truck Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Truck</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Truck Number</Form.Label>
              <Form.Control
                type="text"
                name="truckNumber"
                value={formData.truckNumber}
                onChange={handleChange}
                placeholder="Enter truck number"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Route</Form.Label>
              <Form.Select
                name="routeId"
                value={formData.routeId}
                onChange={handleChange}
                required
              >
                <option value="">Select a route</option>
                {routes.map(route => (
                  <option key={route._id} value={route._id}>{route.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Sales Representative</Form.Label>
              {salesReps.length > 0 ? (
                <Form.Select
                  name="salesRepId"
                  value={formData.salesRepId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a sales representative</option>
                  {salesReps.map(rep => (
                    <option key={rep._id} value={rep._id}>{rep.name}</option>
                  ))}
                </Form.Select>
              ) : (
                <>
                  <Form.Control
                    type="text"
                    disabled
                    value={currentTruck?.salesRepId?.name || "Sales representative info not available"}
                    className="mb-2"
                  />
                  <small className="text-muted">
                    You don't have permission to view sales representatives.
                    Current value will be preserved unless changed below.
                  </small>
                  <Form.Control
                    type="text"
                    name="salesRepId"
                    value={formData.salesRepId}
                    onChange={handleChange}
                    placeholder="Enter sales rep ID"
                    className="mt-2"
                    required
                  />
                </>
              )}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Update Truck'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete truck "{currentTruck?.truckNumber}"? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={loading}>
            {loading ? <Spinner animation="border" size="sm" /> : 'Delete Truck'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TruckManagementPage; 