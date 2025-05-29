import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Accordion, Alert, Spinner, Badge } from 'react-bootstrap';
import { format } from 'date-fns';
import SalesRepSidebar from '../../components/layout/SalesRepSidebar';
import axios from 'axios';
import './ManagerDashboard.css';

const SalesHistoryPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [salesHistory, setSalesHistory] = useState([]);

  useEffect(() => {
    const fetchSalesHistory = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/sales/history');
        setSalesHistory(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching sales history:', err);
        setError('Failed to load sales history. Please try again.');
        setLoading(false);
      }
    };

    fetchSalesHistory();
  }, []);

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return format(date, 'MMMM dd, yyyy');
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

  return (
    <div className="dashboard-container">
      <div className="sidebar-container">
        <SalesRepSidebar />
      </div>
      <div className="content-container">
        <Container fluid>
          <Row className="mb-4">
            <Col>
              <h1>Sales History</h1>
              <p className="lead">View your past sales records</p>
              {error && <Alert variant="danger">{error}</Alert>}
            </Col>
          </Row>

          {salesHistory.length === 0 ? (
            <Alert variant="info">No sales history found.</Alert>
          ) : (
            <Row>
              <Col>
                <Card className="mb-4">
                  <Card.Header className="bg-primary text-white">
                    <h5 className="mb-0">Sales Summary</h5>
                  </Card.Header>
                  <Card.Body>
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Products Sold</th>
                          <th>Total Sales</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salesHistory.map((day, index) => (
                          <tr key={index}>
                            <td>{formatDate(day.date)}</td>
                            <td>{day.totalQuantity}</td>
                            <td>${day.totalSales.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>

                <Accordion defaultActiveKey="0">
                  {salesHistory.map((day, index) => (
                    <Accordion.Item key={index} eventKey={String(index)}>
                      <Accordion.Header>
                        <div className="d-flex justify-content-between w-100 me-3">
                          <span>{formatDate(day.date)}</span>
                          <span>
                            <Badge bg="primary" className="me-2">
                              {day.totalQuantity} Products
                            </Badge>
                            <Badge bg="success">${day.totalSales.toFixed(2)}</Badge>
                          </span>
                        </div>
                      </Accordion.Header>
                      <Accordion.Body>
                        <Table striped hover responsive>
                          <thead>
                            <tr>
                              <th>Time</th>
                              <th>Product</th>
                              <th>Quantity</th>
                              <th>Total Price</th>
                            </tr>
                          </thead>
                          <tbody>
                            {day.entries.map((sale) => (
                              <tr key={sale._id}>
                                <td>{new Date(sale.date).toLocaleTimeString()}</td>
                                <td>{sale.productId.name}</td>
                                <td>{sale.quantity} {sale.productId.unit}</td>
                                <td>${sale.totalPrice.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </Col>
            </Row>
          )}
        </Container>
      </div>
    </div>
  );
};

export default SalesHistoryPage; 