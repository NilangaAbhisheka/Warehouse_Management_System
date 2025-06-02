import React, { useState, useEffect } from 'react';
import { Card, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import Spinner from '../layout/Spinner';

const RecentOrders = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      try {
        const response = await axios.get('/api/orders/recent');
        // Ensure we have unique orders by filtering out duplicates
        const uniqueOrders = response.data.filter((order, index, self) =>
          index === self.findIndex((o) => o.orderNumber === order.orderNumber)
        );
        setOrders(uniqueOrders);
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
      <Card className="shadow-sm h-100">
        <Card.Header className="bg-success text-white">
          <h5 className="mb-0">Recent Orders</h5>
        </Card.Header>
        <Card.Body className="text-center text-danger">
          {error}
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm h-100">
      <Card.Header className="bg-success text-white">
        <h5 className="mb-0">Recent Orders</h5>
      </Card.Header>
      <Card.Body className="p-0">
        {orders.length === 0 ? (
          <div className="text-center py-3">
            <p className="text-muted mb-0">No recent orders found</p>
          </div>
        ) : (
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
              {orders.map(order => (
                <tr key={order._id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customer?.name || 'Unknown Customer'}</td>
                  <td>{format(new Date(order.createdAt), 'MMM dd, yyyy')}</td>
                  <td>
                    <Badge bg={getBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="text-end">${order.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
};

export default RecentOrders; 