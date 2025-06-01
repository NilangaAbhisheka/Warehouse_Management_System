import React, { useState, useEffect } from 'react';
import { Card, Table, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { format } from 'date-fns';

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
      </Card.Body>
    </Card>
  );
};

export default RecentOrders; 