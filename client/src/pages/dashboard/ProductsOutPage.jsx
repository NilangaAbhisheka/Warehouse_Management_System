import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import axios from 'axios';
import './ManagerDashboard.css';

const ProductsOutPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [truckLoad, setTruckLoad] = useState(null);
  const [truck, setTruck] = useState(null);
  const [route, setRoute] = useState(null);

  useEffect(() => {
    const fetchTruckLoadData = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/sales/today-assignment');
        setTruckLoad(res.data.truckLoad);
        setTruck(res.data.truck);
        setRoute(res.data.route);
        setLoading(false);
      } catch (err) {
        setError('Error fetching truck load data');
        setLoading(false);
      }
    };

    fetchTruckLoadData();
  }, []);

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

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <SalesRepSidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>Products Out</h1>
              <p className="lead">Products loaded on your truck for today's sales route</p>
              {error && <Alert variant="danger">{error}</Alert>}
            </Col>
          </Row>

          {/* Truck & Route Info */}
          <Row className="mb-4">
            <Col>
              <Card className="mb-4">
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">Truck & Route Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p><strong>Truck Number:</strong> {truck?.truckNumber || 'Not Assigned'}</p>
                      <p><strong>Status:</strong> {' '}
                        <Badge bg={
                          truckLoad?.status === 'loading' ? 'warning' : 
                          truckLoad?.status === 'in-progress' ? 'success' : 
                          truckLoad?.status === 'completed' ? 'secondary' : 'danger'
                        }>
                          {truckLoad?.status || 'Unknown'}
                        </Badge>
                      </p>
                      {truckLoad?.startTime && (
                        <p><strong>Start Time:</strong> {new Date(truckLoad.startTime).toLocaleString()}</p>
                      )}
                    </Col>
                    <Col md={6}>
                      <p><strong>Route Name:</strong> {route?.name || 'Not Assigned'}</p>
                      <p><strong>Start Location:</strong> {route?.startLocation?.address || 'N/A'}</p>
                      <p><strong>End Location:</strong> {route?.endLocation?.address || 'N/A'}</p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Products Table */}
          <Row>
            <Col>
              <Card>
                <Card.Header className="bg-info text-white">
                  <h5 className="mb-0">Loaded Products</h5>
                </Card.Header>
                <Card.Body>
                  {truckLoad && truckLoad.products && truckLoad.products.length > 0 ? (
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Product Name</th>
                          <th>Category</th>
                          <th>Initial Quantity</th>
                          <th>Current Quantity</th>
                          <th>Unit</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {truckLoad.products.map((product, index) => (
                          <tr key={index}>
                            <td>{product.productId.name}</td>
                            <td>{product.productId.category}</td>
                            <td>{product.quantity}</td>
                            <td>{product.quantity - product.sold - product.returned}</td>
                            <td>{product.productId.unit}</td>
                            <td>
                              <Badge bg={
                                product.quantity - product.sold - product.returned === 0 ? 'danger' : 
                                product.quantity - product.sold - product.returned < (product.quantity * 0.2) ? 'warning' : 
                                'success'
                              }>
                                {product.quantity - product.sold - product.returned === 0 ? 'Out of Stock' : 
                                 product.quantity - product.sold - product.returned < (product.quantity * 0.2) ? 'Low Stock' : 
                                 'In Stock'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <Alert variant="warning">
                      No products loaded onto this truck. Please contact your manager.
                    </Alert>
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

export default ProductsOutPage; 