import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { downloadReturnNote } from '../../services/returnService';
import { toast } from 'react-toastify';
import './ManagerDashboard.css';

const ProductReturnsPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [truckLoad, setTruckLoad] = useState(null);
  const [todayReturns, setTodayReturns] = useState([]);

  // Fetch truck load and today's returns data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch today's assignment (truck load)
        const assignmentRes = await axios.get('/api/sales/today-assignment');
        setTruckLoad(assignmentRes.data.truckLoad);
        
        // Fetch today's returns
        const returnsRes = await axios.get('/api/returns/today');
        setTodayReturns(returnsRes.data);
        
        setLoading(false);
      } catch (err) {
        setError('Error fetching data. Please try again.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDownloadReturnNote = async (returnId) => {
    try {
      await downloadReturnNote(returnId);
    } catch (error) {
      toast.error('Error downloading return note');
      console.error('Error downloading return note:', error);
    }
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

  // Check if sales day has been started
  if (!truckLoad || truckLoad.status !== 'in-progress') {
    return (
      <div className="dashboard-container">
        <div className="sidebar-container">
          <SalesRepSidebar />
        </div>
        <div className="content-container">
          <Container fluid>
            <Alert variant="warning">
              <Alert.Heading>Sales Day Not Started</Alert.Heading>
              <p>
                You need to start the sales day first before recording returns. Please go to the 
                dashboard and click the "Start Sales Day" button.
              </p>
            </Alert>
          </Container>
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
              <h1>Product Returns</h1>
              <p className="lead">Record product returns for your current route</p>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
              <Button 
                variant="primary" 
                className="mb-3"
                onClick={() => navigate('/sales/returns/new')}
              >
                Record New Return
              </Button>
            </Col>
          </Row>

          {/* Current Inventory */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header className="bg-info text-white">
                  <h5 className="mb-0">Current Inventory</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Available</th>
                        <th>Sold</th>
                        <th>Returned</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {truckLoad.products.map(product => {
                        const available = product.quantity - product.sold;
                        return (
                          <tr key={product.productId?._id || product._id}>
                            <td>{product.productId?.name || 'Unknown Product'}</td>
                            <td>{available} {product.productId?.unit || 'units'}</td>
                            <td>{product.sold} {product.productId?.unit || 'units'}</td>
                            <td>{product.returned} {product.productId?.unit || 'units'}</td>
                            <td>
                              <Badge bg={available > 0 ? 'success' : 'danger'}>
                                {available > 0 ? 'In Stock' : 'Out of Stock'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Today's Returns */}
          <Row>
            <Col>
              <Card>
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">Today's Returns</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Customer</th>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayReturns.map(returnItem => (
                        <tr key={returnItem._id}>
                          <td>{new Date(returnItem.createdAt).toLocaleTimeString()}</td>
                          <td>{returnItem.customerId?.shopName || returnItem.customerId?.name || 'N/A'}</td>
                          <td>{returnItem.productId?.name || 'Unknown Product'}</td>
                          <td>{returnItem.quantity} {returnItem.productId?.unit || 'units'}</td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="me-2"
                              onClick={() => navigate(`/sales/returns/${returnItem._id}`)}
                            >
                              View Details
                            </Button>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleDownloadReturnNote(returnItem._id)}
                            >
                              Download Return Note
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default ProductReturnsPage; 