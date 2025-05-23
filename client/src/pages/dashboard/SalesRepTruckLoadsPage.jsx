import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, Button, Modal, Form } from 'react-bootstrap';
import Sidebar from '../../components/layout/Sidebar';
import Spinner from '../../components/layout/Spinner';
import { useTruckLoad } from '../../context/truckLoad/TruckLoadContext';
import { format } from 'date-fns';

const SalesRepTruckLoadsPage = () => {
  const { truckLoads, loading, error, getSalesRepTruckLoads } = useTruckLoad();
  
  const [selectedTruckLoad, setSelectedTruckLoad] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Load sales rep's truck loads on component mount
  useEffect(() => {
    getSalesRepTruckLoads();
  }, []);

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return format(date, 'MMM dd, yyyy');
  };

  // Handle view products
  const handleViewProducts = (truckLoadWithProducts) => {
    setSelectedTruckLoad(truckLoadWithProducts);
    setShowModal(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedTruckLoad(null);
  };

  // Generate status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge bg="warning">Pending</Badge>;
      case 'in-progress':
        return <Badge bg="info">In Progress</Badge>;
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'cancelled':
        return <Badge bg="danger">Cancelled</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <Sidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>My Truck Loads</h1>
              <p className="lead">View your assigned truck loads and products</p>
            </Col>
          </Row>

          {error && (
            <Row className="mb-3">
              <Col>
                <Alert variant="danger">{error}</Alert>
              </Col>
            </Row>
          )}

          <Row>
            <Col>
              <Card className="shadow-sm">
                <Card.Body>
                  {loading ? (
                    <div className="text-center py-5">
                      <Spinner />
                    </div>
                  ) : truckLoads.length === 0 ? (
                    <div className="text-center py-5">
                      <p className="mb-0">No truck loads assigned to you</p>
                    </div>
                  ) : (
                    <Table responsive hover>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Truck</th>
                          <th>Route</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {truckLoads.map(truckLoadData => {
                          const { truckLoad, products } = truckLoadData;
                          return (
                            <tr key={truckLoad._id}>
                              <td>{formatDate(truckLoad.date)}</td>
                              <td>
                                {truckLoad.truckId && truckLoad.truckId.truckNumber ? 
                                  truckLoad.truckId.truckNumber : 'N/A'}
                              </td>
                              <td>
                                {truckLoad.routeId && truckLoad.routeId.name ? 
                                  truckLoad.routeId.name : 'N/A'}
                              </td>
                              <td>{getStatusBadge(truckLoad.status)}</td>
                              <td>
                                <Button 
                                  variant="primary" 
                                  size="sm"
                                  onClick={() => handleViewProducts(truckLoadData)}
                                >
                                  <i className="fas fa-eye me-1"></i> View Products
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Products Modal */}
          <Modal
            show={showModal}
            onHide={handleCloseModal}
            size="lg"
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>
                Products for {selectedTruckLoad?.truckLoad && formatDate(selectedTruckLoad.truckLoad.date)}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedTruckLoad?.products?.length > 0 ? (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Sold</th>
                      <th>Returned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTruckLoad.products.map(product => (
                      <tr key={product._id}>
                        <td>{product.productId.name}</td>
                        <td>{product.quantity}</td>
                        <td>{product.sold || 0}</td>
                        <td>{product.returned || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-center py-3">No products found for this truck load</p>
              )}

              {selectedTruckLoad?.truckLoad?.notes && (
                <div className="mt-3">
                  <h6>Notes:</h6>
                  <p>{selectedTruckLoad.truckLoad.notes}</p>
                </div>
              )}

              {selectedTruckLoad?.truckLoad?.routeId?.waypoints?.length > 0 && (
                <div className="mt-3">
                  <h6>Route Information:</h6>
                  <p>
                    <strong>Start:</strong> {selectedTruckLoad.truckLoad.routeId.startLocation?.address || 'N/A'}
                  </p>
                  <p>
                    <strong>End:</strong> {selectedTruckLoad.truckLoad.routeId.endLocation?.address || 'N/A'}
                  </p>
                  <p>
                    <strong>Waypoints:</strong> {selectedTruckLoad.truckLoad.routeId.waypoints.length}
                  </p>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>
        </Container>
      </div>
    </div>
  );
};

export default SalesRepTruckLoadsPage; 