import React from 'react';
import { Card, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const RecentOrders = () => {
  // Mock data for recent orders
  const recentOrders = [
    {
      id: 'ORD-001',
      customer: 'Acme Corp',
      date: '2023-10-15',
      status: 'Pending',
      total: 1250.00
    },
    {
      id: 'ORD-002',
      customer: 'Tech Solutions',
      date: '2023-10-14',
      status: 'Processing',
      total: 780.50
    },
    {
      id: 'ORD-003',
      customer: 'Global Industries',
      date: '2023-10-13',
      status: 'Shipped',
      total: 3420.75
    },
    {
      id: 'ORD-004',
      customer: 'Local Store',
      date: '2023-10-12',
      status: 'Delivered',
      total: 895.25
    },
    {
      id: 'ORD-005',
      customer: 'Smart Electronics',
      date: '2023-10-11',
      status: 'Cancelled',
      total: 1650.00
    }
  ];
  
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
  
  return (
    <Card className="shadow-sm h-100">
      <Card.Header className="bg-success text-white">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Recent Orders</h5>
          <i className="fas fa-shopping-cart"></i>
        </div>
      </Card.Header>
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
            {recentOrders.map(order => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.customer}</td>
                <td>{order.date}</td>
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