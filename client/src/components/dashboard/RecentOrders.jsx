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
        setLoading(true);
        const response = await axios.get('/api/orders/recent');
        setRecentOrders(response.data);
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
        <Card.Header className="bg-danger text-white">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Recent Orders</h5>
            <i className="fas fa-exclamation-circle"></i>
          </div>
        </Card.Header>
        <Card.Body>
          <p className="text-center text-danger">{error}</p>
        </Card.Body>
      </Card>
    );
  }
  
  return (
    <Card className="shadow-sm h-100">
      <Card.Header className="bg-primary text-white">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Recent Orders</h5>
          <i className="fas fa-shopping-cart"></i>
        </div>
      </Card.Header>
      <Card.Body>
        {recentOrders.length > 0 ? (
          <Table striped hover size="sm" className="mb-0">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order._id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customer.name}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Badge bg={getBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </td>
                  <td>${order.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-center py-3">No recent orders to display</p>
        )}
      </Card.Body>
      <Card.Footer className="bg-white">
        <Link to="/orders" className="btn btn-sm btn-outline-secondary d-block">
          View All Orders
        </Link>
      </Card.Footer>
    </Card>
  );
};

export default RecentOrders; 