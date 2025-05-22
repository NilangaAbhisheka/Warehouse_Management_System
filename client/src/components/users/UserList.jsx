import React, { useEffect } from 'react';
import { Table, Button, Card, Spinner, Badge } from 'react-bootstrap';
import { useUser } from '../../context/user/UserContext';

const UserList = ({ onEdit, onAdd }) => {
  const { users, loading, getUsers } = useUser();

  useEffect(() => {
    getUsers();
    // eslint-disable-next-line
  }, []);

  // Format role for display
  const formatRole = (role) => {
    switch (role) {
      case 'admin':
        return <Badge bg="danger">Administrator</Badge>;
      case 'owner':
        return <Badge bg="primary">Owner</Badge>;
      case 'warehouse_manager':
        return <Badge bg="success">Warehouse Manager</Badge>;
      case 'sales_rep':
        return <Badge bg="info">Sales Representative</Badge>;
      default:
        return <Badge bg="secondary">{role}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <Card>
      <Card.Header className="d-flex justify-content-between align-items-center">
        <h5 className="mb-0">User Management</h5>
        <Button variant="primary" size="sm" onClick={onAdd}>
          <i className="fas fa-plus me-1"></i> Add New User
        </Button>
      </Card.Header>
      <Card.Body>
        {users.length === 0 ? (
          <div className="text-center p-4">
            <p className="mb-0">No users found</p>
          </div>
        ) : (
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id || user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{formatRole(user.role)}</td>
                  <td>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-2"
                      onClick={() => onEdit(user)}
                    >
                      <i className="fas fa-edit"></i>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
};

export default UserList; 