import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Pagination, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Sidebar from '../../components/layout/Sidebar';
import Spinner from '../../components/layout/Spinner';
import { useTruckLoad } from '../../context/truckLoad/TruckLoadContext';
import { format } from 'date-fns';

const TruckLoadsListPage = () => {
  const navigate = useNavigate();
  const { truckLoads, loading, error, pagination, getTruckLoads, getTruckLoadsByDate, deleteTruckLoad } = useTruckLoad();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [filterDate, setFilterDate] = useState(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertVariant, setAlertVariant] = useState('success');

  // Load truck loads on component mount
  useEffect(() => {
    if (filterDate) {
      // Format date as YYYY-MM-DD for API
      const formattedDate = format(filterDate, 'yyyy-MM-dd');
      getTruckLoadsByDate(formattedDate);
    } else {
      getTruckLoads(currentPage, 10);
    }
  }, [currentPage, filterDate]);

  // Handle date filter change
  const handleDateChange = (date) => {
    setFilterDate(date);
    setCurrentPage(1); // Reset to first page when filtering
  };

  // Clear date filter
  const clearDateFilter = () => {
    setFilterDate(null);
    setCurrentPage(1);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Handle truck load deletion
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this truck load?')) {
      const result = await deleteTruckLoad(id);
      
      if (result.success) {
        setAlertMessage('Truck load deleted successfully');
        setAlertVariant('success');
      } else {
        setAlertMessage(result.error || 'Failed to delete truck load');
        setAlertVariant('danger');
      }
      
      setShowAlert(true);
      
      // Refresh the list
      if (filterDate) {
        const formattedDate = format(filterDate, 'yyyy-MM-dd');
        getTruckLoadsByDate(formattedDate);
      } else {
        getTruckLoads(currentPage, 10);
      }
    }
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

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return format(date, 'MMM dd, yyyy');
  };

  // Pagination component
  const renderPagination = () => {
    if (!pagination || (!pagination.next && !pagination.prev)) {
      return null;
    }

    return (
      <Pagination className="justify-content-center mt-4">
        <Pagination.Prev 
          onClick={() => handlePageChange(currentPage - 1)} 
          disabled={!pagination.prev}
        />
        <Pagination.Item active>{currentPage}</Pagination.Item>
        <Pagination.Next 
          onClick={() => handlePageChange(currentPage + 1)} 
          disabled={!pagination.next}
        />
      </Pagination>
    );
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
              <h1>Truck Loads</h1>
              <p className="lead">Manage daily truck loads</p>
            </Col>
          </Row>

          {/* Alert for success/error messages */}
          {showAlert && (
            <Row className="mb-3">
              <Col>
                <Alert 
                  variant={alertVariant} 
                  onClose={() => setShowAlert(false)} 
                  dismissible
                >
                  {alertMessage}
                </Alert>
              </Col>
            </Row>
          )}

          <Row className="mb-4">
            <Col md={6}>
              <Form className="d-flex align-items-end">
                <Form.Group className="me-3">
                  <Form.Label>Filter by Date</Form.Label>
                  <DatePicker
                    selected={filterDate}
                    onChange={handleDateChange}
                    className="form-control"
                    dateFormat="MM/dd/yyyy"
                    placeholderText="Select date"
                    isClearable
                  />
                </Form.Group>
                <Button 
                  variant="secondary" 
                  onClick={clearDateFilter}
                  disabled={!filterDate}
                >
                  Clear Filter
                </Button>
              </Form>
            </Col>
            <Col md={6} className="text-md-end">
              <Button 
                variant="primary" 
                onClick={() => navigate('/trucks/load')}
              >
                <i className="fas fa-plus me-2"></i> Load New Truck
              </Button>
            </Col>
          </Row>

          <Row>
            <Col>
              <Card className="shadow-sm">
                <Card.Body>
                  {loading ? (
                    <div className="text-center py-5">
                      <Spinner />
                    </div>
                  ) : error ? (
                    <Alert variant="danger">{error}</Alert>
                  ) : truckLoads.length === 0 ? (
                    <div className="text-center py-5">
                      <p className="mb-0">No truck loads found</p>
                      {filterDate && (
                        <p className="mt-2">
                          <Button 
                            variant="link" 
                            onClick={clearDateFilter}
                          >
                            Clear date filter
                          </Button>
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      <Table responsive hover>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Truck</th>
                            <th>Sales Rep</th>
                            <th>Route</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {truckLoads.map(truckLoad => (
                            <tr key={truckLoad._id}>
                              <td>{formatDate(truckLoad.date)}</td>
                              <td>
                                {truckLoad.truckId && truckLoad.truckId.truckNumber ? 
                                  truckLoad.truckId.truckNumber : 'N/A'}
                              </td>
                              <td>
                                {truckLoad.salesRepId && truckLoad.salesRepId.name ? 
                                  truckLoad.salesRepId.name : 'N/A'}
                              </td>
                              <td>
                                {truckLoad.routeId && truckLoad.routeId.name ? 
                                  truckLoad.routeId.name : 'N/A'}
                              </td>
                              <td>{getStatusBadge(truckLoad.status)}</td>
                              <td>
                                <Link 
                                  to={`/trucks/load/${truckLoad._id}`} 
                                  className="btn btn-sm btn-info me-2"
                                >
                                  <i className="fas fa-eye"></i> View
                                </Link>
                                <Button 
                                  variant="danger" 
                                  size="sm"
                                  onClick={() => handleDelete(truckLoad._id)}
                                >
                                  <i className="fas fa-trash"></i> Delete
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>

                      {renderPagination()}
                    </>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default TruckLoadsListPage; 