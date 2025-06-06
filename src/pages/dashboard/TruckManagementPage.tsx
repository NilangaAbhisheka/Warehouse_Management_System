import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Badge, Alert, Spinner } from 'react-bootstrap';
import { FaTruck, FaEdit, FaTrash, FaFileUpload } from 'react-icons/fa';
import axios from 'axios';
import './TruckManagementPage.css';

interface Truck {
  _id: string;
  truckNumber: string;
  licensePlate: string;
  capacity: number;
  type: 'box' | 'refrigerated' | 'flatbed';
  status: 'active' | 'maintenance' | 'inactive';
  documents?: {
    registration?: { path: string };
    insurance?: { path: string };
  };
}

const TruckManagementPage: React.FC = () => {
  // State
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null);
  const [formData, setFormData] = useState({
    truckNumber: '',
    licensePlate: '',
    capacity: '',
    type: 'box',
    status: 'active',
    registration: null as File | null,
    insurance: null as File | null
  });

  // Fetch trucks
  useEffect(() => {
    fetchTrucks();
  }, []);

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
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'file') {
      const fileInput = e.target as HTMLInputElement;
      const files = fileInput.files;
      setFormData(prev => ({
        ...prev,
        [name]: files ? files[0] : null
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle truck creation
  const handleAddSubmit = async (e: React.FormEvent) => {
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
  const handleEditSubmit = async (e: React.FormEvent) => {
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
  const openEditModal = (truck: Truck) => {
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
    <Container fluid className="truck-management-container">
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">
            <FaTruck className="me-2" />
            Truck Management
          </h1>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={() => setShowAddModal(true)}>
            <FaTruck className="me-2" />
            Add New Truck
          </Button>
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
        <Card>
          <Card.Body>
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
          </Card.Body>
        </Card>
      )}

      {/* Add/Edit Modal */}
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

export default TruckManagementPage; 