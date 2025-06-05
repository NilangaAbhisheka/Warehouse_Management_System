import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Badge, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaUsers, FaWarehouse, FaTruck, FaRoute, FaIndustry, FaEdit, FaTrash, FaFileUpload } from 'react-icons/fa';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './AdminDashboard.css';

const AdminDashboard = () => {
  // Analytics data state
  const analyticsData = {
    revenue: 0,
    orders: 0,
    avgOrderValue: 0,
    lastUpdated: new Date().toLocaleString()
  };

  // Truck management state
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [formData, setFormData] = useState({
    truckNumber: '',
    licensePlate: '',
    capacity: '',
    type: 'box',
    status: 'active',
    registration: null,
    insurance: null
  });

  // Fetch trucks when component mounts
  useEffect(() => {
    fetchTrucks();
  }, []);

  // Fetch trucks from API
  const fetchTrucks = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/trucks');
      setTrucks(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to load trucks. Please try again.');
      console.error('Error fetching trucks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle truck creation
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null) {
          formDataToSend.append(key, value);
        }
      });

      await axios.post('/api/trucks', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setShowAddModal(false);
      resetForm();
      fetchTrucks();
      setError(null);
    } catch (err) {
      setError('Failed to add truck. Please try again.');
      console.error('Error adding truck:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle truck update
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTruck) return;

    try {
      setLoading(true);
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null) {
          formDataToSend.append(key, value);
        }
      });

      await axios.put(`/api/trucks/${selectedTruck._id}`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setShowEditModal(false);
      resetForm();
      fetchTrucks();
      setError(null);
    } catch (err) {
      setError('Failed to update truck. Please try again.');
      console.error('Error updating truck:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle truck deletion
  const handleDelete = async () => {
    if (!selectedTruck) return;

    try {
      setLoading(true);
      await axios.delete(`/api/trucks/${selectedTruck._id}`);
      setShowDeleteModal(false);
      fetchTrucks();
      setError(null);
    } catch (err) {
      setError('Failed to delete truck. Please try again.');
      console.error('Error deleting truck:', err);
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
      status: 'active',
      registration: null,
      insurance: null
    });
    setSelectedTruck(null);
  };

  // Open edit modal
  const openEditModal = (truck) => {
    setSelectedTruck(truck);
    setFormData({
      truckNumber: truck.truckNumber,
      licensePlate: truck.licensePlate,
      capacity: truck.capacity.toString(),
      type: truck.type,
      status: truck.status,
      registration: null,
      insurance: null
    });
    setShowEditModal(true);
  };

  return (
    <Container fluid>
      <h1 className="dashboard-title my-4">Admin Dashboard</h1>

      {/* Analytics Overview */}
      <div className="analytics-section mb-4">
        <h2 className="section-title">
          <i className="fas fa-chart-line me-2"></i>
          Analytics Overview
        </h2>
        <Row>
          <Col md={4}>
            <div className="stat-card">
              <h3>Revenue</h3>
              <p className="stat-value">${analyticsData.revenue}</p>
              <span className="stat-change">↑ 0.0%</span>
            </div>
          </Col>
          <Col md={4}>
            <div className="stat-card">
              <h3>Orders</h3>
              <p className="stat-value">{analyticsData.orders}</p>
              <span className="stat-change">↑ 0.0%</span>
            </div>
          </Col>
          <Col md={4}>
            <div className="stat-card">
              <h3>Avg. Order Value</h3>
              <p className="stat-value">${analyticsData.avgOrderValue}</p>
              <span className="stat-change">↑ 0.0%</span>
            </div>
          </Col>
        </Row>
      </div>

      {/* Management Cards */}
      <Row>
        {/* User Management */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaUsers />
              </div>
              <Card.Title>User Management</Card.Title>
              <Card.Text>
                Manage system users and their roles.
              </Card.Text>
              <Link to="/users" className="btn btn-primary w-100">
                Manage Users
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">
              Admin access
            </Card.Footer>
          </Card>
        </Col>

        {/* Inventory Overview */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaWarehouse />
              </div>
              <Card.Title>Inventory Overview</Card.Title>
              <Card.Text>
                View and manage warehouse inventory.
              </Card.Text>
              <Link to="/inventory" className="btn btn-primary w-100">
                View Inventory
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">
              Admin access
            </Card.Footer>
          </Card>
        </Col>

        {/* Truck Management */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaTruck />
              </div>
              <Card.Title>Truck Management</Card.Title>
              <Card.Text>
                Manage trucks and their assignments.
              </Card.Text>
              <Button variant="primary" className="w-100" onClick={() => setShowAddModal(true)}>
                Manage Trucks
              </Button>
            </Card.Body>
            <Card.Footer className="text-muted">
              Admin access
            </Card.Footer>
          </Card>
        </Col>

        {/* Route Planning */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaRoute />
              </div>
              <Card.Title>Route Planning</Card.Title>
              <Card.Text>
                Plan and manage delivery routes.
              </Card.Text>
              <Link to="/routes" className="btn btn-primary w-100">
                Manage Routes
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">
              Admin access
            </Card.Footer>
          </Card>
        </Col>

        {/* Warehouse Operations */}
        <Col md={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">
                <FaIndustry />
              </div>
              <Card.Title>Warehouse Operations</Card.Title>
              <Card.Text>
                Monitor warehouse operations and stock levels.
              </Card.Text>
              <Link to="/operations" className="btn btn-primary w-100">
                View Operations
              </Link>
            </Card.Body>
            <Card.Footer className="text-muted">
              Admin access
            </Card.Footer>
          </Card>
        </Col>
      </Row>

      {/* Truck Management Modal */}
      <Modal size="lg" show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Truck Management</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <div className="d-flex justify-content-end mb-3">
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <FaTruck className="me-2" />
              Add New Truck
            </Button>
          </div>

          {loading ? (
            <div className="text-center my-5">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Truck ID</th>
                  <th>License Plate</th>
                  <th>Capacity</th>
                  <th>Type</th>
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
                    <td>
                      <Badge bg="info">{truck.type}</Badge>
                    </td>
                    <td>
                      <Badge bg={
                        truck.status === 'active' ? 'success' :
                        truck.status === 'maintenance' ? 'warning' : 'secondary'
                      }>
                        {truck.status}
                      </Badge>
                    </td>
                    <td>
                      {truck.documents?.registration && (
                        <a href={truck.documents.registration.path} target="_blank" rel="noopener noreferrer" className="me-2">
                          <FaFileUpload /> Registration
                        </a>
                      )}
                      {truck.documents?.insurance && (
                        <a href={truck.documents.insurance.path} target="_blank" rel="noopener noreferrer">
                          <FaFileUpload /> Insurance
                        </a>
                      )}
                    </td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => openEditModal(truck)}
                      >
                        <FaEdit /> Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => {
                          setSelectedTruck(truck);
                          setShowDeleteModal(true);
                        }}
                      >
                        <FaTrash /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
      </Modal>

      {/* Add/Edit Truck Modal */}
      <Modal show={showAddModal || showEditModal} onHide={() => {
        showAddModal ? setShowAddModal(false) : setShowEditModal(false);
        resetForm();
      }}>
        <Modal.Header closeButton>
          <Modal.Title>{showAddModal ? 'Add New Truck' : 'Edit Truck'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={showAddModal ? handleAddSubmit : handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Truck ID</Form.Label>
              <Form.Control
                type="text"
                name="truckNumber"
                value={formData.truckNumber}
                onChange={handleChange}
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
                required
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
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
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
                accept=".pdf,.jpg,.jpeg,.png"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Insurance Document</Form.Label>
              <Form.Control
                type="file"
                name="insurance"
                onChange={handleChange}
                accept=".pdf,.jpg,.jpeg,.png"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => {
              showAddModal ? setShowAddModal(false) : setShowEditModal(false);
              resetForm();
            }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? (
                <Spinner animation="border" size="sm" />
              ) : (
                showAddModal ? 'Add Truck' : 'Save Changes'
              )}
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
          Are you sure you want to delete truck "{selectedTruck?.truckNumber}"?
          This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={loading}>
            {loading ? (
              <Spinner animation="border" size="sm" />
            ) : (
              'Delete Truck'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminDashboard; 