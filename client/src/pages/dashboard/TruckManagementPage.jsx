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
    licensePlate: '',
    capacity: '',
    type: 'box',
    routeId: '',
    salesRepId: '',
    status: 'active',
    registration: null,
    insurance: null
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
    const { name, value, files } = e.target;
    if (files) {
      setFormData({
        ...formData,
        [name]: files[0]
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  // Handle form submission for adding a new truck
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const form = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null) {
          form.append(key, formData[key]);
        }
      });

      await axios.post('/api/trucks', form, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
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
      const form = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null) {
          form.append(key, formData[key]);
        }
      });

      await axios.put(`/api/trucks/${currentTruck._id}`, form, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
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

  // Handle document upload
  const handleDocumentUpload = async (truckId, files) => {
    setLoading(true);
    try {
      const form = new FormData();
      if (files.registration) {
        form.append('registration', files.registration);
      }
      if (files.insurance) {
        form.append('insurance', files.insurance);
      }

      await axios.put(`/api/trucks/${truckId}/documents`, form, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      fetchTrucks();
      setError(null);
    } catch (err) {
      console.error('Error uploading documents:', err);
      setError(err.response?.data?.error || 'Failed to upload documents. Please try again.');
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
      licensePlate: '',
      capacity: '',
      type: 'box',
      routeId: '',
      salesRepId: '',
      status: 'active',
      registration: null,
      insurance: null
    });
    setCurrentTruck(null);
  };

  // Open edit modal
  const openEditModal = (truck) => {
    setCurrentTruck(truck);
    setFormData({
      truckNumber: truck.truckNumber,
      licensePlate: truck.licensePlate,
      capacity: truck.capacity,
      type: truck.type,
      routeId: truck.routeId?._id || '',
      salesRepId: truck.salesRepId?._id || '',
      status: truck.status,
      registration: null,
      insurance: null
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
                      <th>License Plate</th>
                      <th>Capacity</th>
                      <th>Type</th>
                      <th>Route</th>
                      <th>Sales Representative</th>
                      <th>Status</th>
                      <th>Documents</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trucks.map(truck => (
                      <tr key={truck._id}>
                        <td>{truck.truckNumber}</td>
                        <td>{truck.licensePlate}</td>
                        <td>{truck.capacity}</td>
                        <td>{truck.type}</td>
                        <td>{truck.routeId?.name || 'N/A'}</td>
                        <td>{truck.salesRepId?.name || 'N/A'}</td>
                        <td>{getStatusBadge(truck.status)}</td>
                        <td>
                          {truck.documents?.registration && (
                            <a href={truck.documents.registration.path} target="_blank" rel="noopener noreferrer" className="me-2">
                              <i className="fas fa-file-alt"></i> Registration
                            </a>
                          )}
                          {truck.documents?.insurance && (
                            <a href={truck.documents.insurance.path} target="_blank" rel="noopener noreferrer">
                              <i className="fas fa-file-alt"></i> Insurance
                            </a>
                          )}
                        </td>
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

      {/* Add/Edit Truck Modal */}
      <Modal show={showAddModal || showEditModal} onHide={() => showAddModal ? setShowAddModal(false) : setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{showAddModal ? 'Add New Truck' : 'Edit Truck'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={showAddModal ? handleAddSubmit : handleEditSubmit}>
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
              <Form.Label>License Plate</Form.Label>
              <Form.Control
                type="text"
                name="licensePlate"
                value={formData.licensePlate}
                onChange={handleChange}
                placeholder="Enter license plate"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Capacity</Form.Label>
              <Form.Control
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="Enter capacity"
                required
                min="0"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="box">Box</option>
                <option value="refrigerated">Refrigerated</option>
                <option value="flatbed">Flatbed</option>
                <option value="other">Other</option>
              </Form.Select>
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

            <Form.Group className="mb-3">
              <Form.Label>Registration Document</Form.Label>
              <Form.Control
                type="file"
                name="registration"
                onChange={handleChange}
                accept=".pdf,image/*"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Insurance Document</Form.Label>
              <Form.Control
                type="file"
                name="insurance"
                onChange={handleChange}
                accept=".pdf,image/*"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => showAddModal ? setShowAddModal(false) : setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : (showAddModal ? 'Add Truck' : 'Update Truck')}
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