import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import axios from 'axios';
import { format } from 'date-fns';

const ActivityLogsPage = () => {
  const { user } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [users, setUsers] = useState([]);

  // Load logs on component mount
  useEffect(() => {
    fetchLogs();
    fetchUsers();
  }, []);

  // Fetch activity logs from the API
  const fetchLogs = async (filters = {}) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Construct query parameters
      let queryParams = new URLSearchParams();
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);
      if (filters.action) queryParams.append('action', filters.action);
      if (filters.userId) queryParams.append('userId', filters.userId);
      
      const res = await axios.get(`/api/logs?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setLogs(res.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching logs:', err);
      setError('Failed to load activity logs. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users for the user filter dropdown
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Users API returns an object with data property containing the users array
      if (res.data && res.data.data && Array.isArray(res.data.data)) {
        setUsers(res.data.data);
      } else {
        console.error('Unexpected users response format:', res.data);
        setUsers([]);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setUsers([]);
    }
  };

  // Handle filter application
  const applyFilters = (e) => {
    e.preventDefault();
    fetchLogs({
      startDate,
      endDate,
      action: actionFilter,
      userId: userFilter
    });
  };

  // Reset all filters
  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setActionFilter('');
    setUserFilter('');
    fetchLogs();
  };

  // Export logs to CSV
  const exportToCsv = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Construct query parameters for the export
      let queryParams = new URLSearchParams();
      if (startDate) queryParams.append('startDate', startDate);
      if (endDate) queryParams.append('endDate', endDate);
      if (actionFilter) queryParams.append('action', actionFilter);
      if (userFilter) queryParams.append('userId', userFilter);
      
      // Use the server URL directly
      const serverUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      // For direct download, we need to use fetch with blob response then create a download link
      const response = await fetch(`${serverUrl}/api/logs/export?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Export failed');
      }
      
      // Get the blob from the response
      const blob = await response.blob();
      
      // Create a download link and trigger the download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'activity_logs.csv';
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error exporting logs:', err);
      setError('Failed to export logs. Please try again.');
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm:ss');
  };

  // Get action display name
  const getActionDisplayName = (action) => {
    const actionMap = {
      login: 'Login',
      logout: 'Logout',
      product_create: 'Product Created',
      product_update: 'Product Updated',
      product_delete: 'Product Deleted',
      user_create: 'User Created',
      user_update: 'User Updated',
      user_delete: 'User Deleted',
      sales_create: 'Sale Created',
      sales_update: 'Sale Updated',
      sales_delete: 'Sale Deleted',
      other: 'Other'
    };
    return actionMap[action] || action;
  };

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>System Activity Logs</h1>
          <p className="lead">View and filter system activity logs</p>
        </Col>
      </Row>

      <Card className="mb-4">
        <Card.Body>
          <Card.Title>Filter Logs</Card.Title>
          <Form onSubmit={applyFilters}>
            <Row>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Action</Form.Label>
                  <Form.Select 
                    value={actionFilter} 
                    onChange={(e) => setActionFilter(e.target.value)}
                  >
                    <option value="">All Actions</option>
                    <option value="login">Login</option>
                    <option value="logout">Logout</option>
                    <option value="product_create">Product Created</option>
                    <option value="product_update">Product Updated</option>
                    <option value="product_delete">Product Deleted</option>
                    <option value="user_create">User Created</option>
                    <option value="user_update">User Updated</option>
                    <option value="user_delete">User Deleted</option>
                    <option value="sales_create">Sale Created</option>
                    <option value="sales_update">Sale Updated</option>
                    <option value="sales_delete">Sale Deleted</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>User</Form.Label>
                  <Form.Select 
                    value={userFilter} 
                    onChange={(e) => setUserFilter(e.target.value)}
                  >
                    <option value="">All Users</option>
                    {Array.isArray(users) && users.map(user => (
                      <option key={user._id} value={user._id}>
                        {user.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col className="d-flex gap-2">
                <Button type="submit" variant="primary">Apply Filters</Button>
                <Button type="button" variant="secondary" onClick={resetFilters}>Reset Filters</Button>
                <Button type="button" variant="success" onClick={exportToCsv}>Export to CSV</Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <Card.Body>
          <Card.Title>Activity Logs</Card.Title>
          
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : !Array.isArray(logs) || logs.length === 0 ? (
            <Alert variant="info">No activity logs found.</Alert>
          ) : (
            <Table responsive striped hover>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(logs) && logs.map(log => (
                  <tr key={log._id}>
                    <td>{formatDate(log.createdAt)}</td>
                    <td>{log.username}</td>
                    <td>{getActionDisplayName(log.action)}</td>
                    <td>{log.details}</td>
                    <td>{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ActivityLogsPage; 