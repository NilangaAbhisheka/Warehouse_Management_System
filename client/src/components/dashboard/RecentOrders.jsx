import React, { useState, useEffect } from 'react';
import { Card, Table, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { format } from 'date-fns';
import React, { useState, useEffect } from 'react';
import { Card, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Spinner from '../layout/Spinner';

const RecentOrders = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      try {
        const res = await axios.get('/api/orders/recent');
        // Ensure we have unique orders by filtering out duplicates
        const uniqueOrders = res.data.filter((order, index, self) =>
          index === self.findIndex((o) => o.orderNumber === order.orderNumber)
        );
        setRecentOrders(uniqueOrders);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch recent orders');
        setLoading(false);
        console.error('Error fetching recent orders:', err);
      }
    };

    fetchRecentOrders();
  }, []);

  if (loading) {
    return (
      <Card className="h-100">
        <Card.Header>
          <h5 className="mb-0">Recent Orders</h5>
        </Card.Header>
        <Card.Body className="d-flex justify-content-center align-items-center">
          <Spinner animation="border" />
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="h-100">
        <Card.Header>
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      try {
        const response = await axios.get('/api/orders/recent');
        setOrders(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching recent orders:', err);
        setError('Failed to load recent orders');
        setLoading(false);
      }
    };

    fetchRecentOrders();
  }, []);

  // Function to determine badge color based on status
  const getBadgeVariant = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'warning';
      case 'processing':
        return 'info';
      case 'shipped':
        return 'primary';
      case 'delivered':
        return 'success';
      case 'cancelled':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return (
      <Card className="shadow-sm h-100">
        <Card.Body className="text-center text-danger">
          {error}
        </Card.Body>
      </Card>
    );
  }
  
  return (
    <Card className="shadow-sm h-100">
      <Card.Header className="bg-success text-white">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Recent Orders</h5>
        </Card.Header>
        <Card.Body>
          <div className="text-danger">{error}</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="h-100">
      <Card.Header>
        <h5 className="mb-0">Recent Orders</h5>
      </Card.Header>
      <Card.Body>
        {recentOrders.length === 0 ? (
          <p className="text-muted">No recent orders found</p>
        ) : (
          <Table responsive hover>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customer?.name || 'Unknown Customer'}</td>
                  <td>{format(new Date(order.createdAt), 'MMM dd, yyyy')}</td>
                  <td>${order.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      <Card.Body className="p-0">
        <Table hover responsive className="mb-0">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Status</th>
              <th className="text-end">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map(order => (
                <tr key={order._id}>
                  <td>{order.orderId}</td>
                  <td>{order.customer}</td>
                  <td>{new Date(order.date).toLocaleDateString()}</td>
                  <td>
                    <Badge bg={getBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="text-end">${order.total.toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-3">
                  No recent orders found
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export default RecentOrders; 