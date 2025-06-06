import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Spinner, Badge, Modal, Alert, Form } from 'react-bootstrap';
import { useUser } from '../../context/user/UserContext';

const UserList = ({ onEdit, onAdd }) => {
  const { users, loading, getUsers, deleteUser, resetPassword } = useUser();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToResetPassword, setUserToResetPassword] = useState(null);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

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

  // Handle delete user confirmation
  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  // Handle cancel delete
  const handleCancelDelete = () => {
    setUserToDelete(null);
    setShowDeleteModal(false);
  };

  // Handle confirm delete
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    const result = await deleteUser(userToDelete.id || userToDelete._id);
    
    if (result.success) {
      setAlert({
        show: true,
        type: 'success',
        message: 'User deleted successfully'
      });
      
      // Refresh the user list
      getUsers();
    } else {
      setAlert({
        show: true,
        type: 'danger',
        message: result.error || 'Failed to delete user'
      });
    }
    
    setShowDeleteModal(false);
    setUserToDelete(null);
    
    // Hide alert after 3 seconds
    setTimeout(() => {
      setAlert({ show: false, type: '', message: '' });
    }, 3000);
  };

  // Handle reset password click
  const handleResetPasswordClick = (user) => {
    setUserToResetPassword(user);
    setShowResetPasswordModal(true);
    setNewPassword('');
    setConfirmPassword('');
  };

  // Handle cancel reset password
  const handleCancelResetPassword = () => {
    setUserToResetPassword(null);
    setShowResetPasswordModal(false);
    setNewPassword('');
    setConfirmPassword('');
  };

  // Handle confirm reset password
  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    if (!userToResetPassword) return;

    if (newPassword !== confirmPassword) {
      setAlert({
        show: true,
        type: 'danger',
        message: 'Passwords do not match'
      });
      return;
    }

    const result = await resetPassword(userToResetPassword.id || userToResetPassword._id, newPassword);
    
    if (result.success) {
      setAlert({
        show: true,
        type: 'success',
        message: 'Password reset successfully'
      });
      handleCancelResetPassword();
    } else {
      setAlert({
        show: true,
        type: 'danger',
        message: result.error || 'Failed to reset password'
      });
    }
    
    // Hide alert after 3 seconds
    setTimeout(() => {
      setAlert({ show: false, type: '', message: '' });
    }, 3000);
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <>
      {alert.show && (
        <Alert variant={alert.type} className="mb-3">
          {alert.message}
        </Alert>
      )}
      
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
                      <Button 
                        variant="outline-warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleResetPasswordClick(user)}
                      >
                        <i className="fas fa-key"></i>
                      </Button>
                      {user.role !== 'admin' && user.role !== 'owner' && (
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeleteClick(user)}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={handleCancelDelete}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete user: <strong>{userToDelete?.name}</strong>?
          <p className="text-danger mt-2">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelDelete}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Delete User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Reset Password Modal */}
      <Modal show={showResetPasswordModal} onHide={handleCancelResetPassword}>
        <Modal.Header closeButton>
          <Modal.Title>Reset Password</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleConfirmResetPassword}>
          <Modal.Body>
            <p>Reset password for user: <strong>{userToResetPassword?.name}</strong></p>
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={6}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                minLength={6}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCancelResetPassword}>
              Cancel
            </Button>
            <Button variant="warning" type="submit">
              Reset Password
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default UserList; 