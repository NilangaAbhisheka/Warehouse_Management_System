import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { useUser } from '../../context/user/UserContext';

const UserEditForm = ({ user, onClose }) => {
  const { updateUser } = useUser();
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: ''
  });

  // Set initial form data when user prop changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'sales_rep'
      });
    }
  }, [user]);

  const { name, email, role } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (name === '' || email === '') {
      setAlert({
        show: true,
        type: 'danger',
        message: 'Please fill in all required fields'
      });
      return;
    }

    // Update user
    const result = await updateUser(user.id || user._id, {
      name,
      email,
      role
    });

    if (result.success) {
      setAlert({
        show: true,
        type: 'success',
        message: 'User updated successfully'
      });
      
      // Close form after a delay if onClose is provided
      if (onClose) {
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } else {
      setAlert({
        show: true,
        type: 'danger',
        message: result.error || 'Failed to update user'
      });
    }
  };

  // Determine if role field should be disabled (admin/owner can't change other admin/owner roles)
  const isRoleDisabled = (user?.role === 'admin' || user?.role === 'owner');

  return (
    <Card className="mb-4">
      <Card.Body>
        <h2 className="text-center mb-4">Edit User</h2>
        {alert.show && <Alert variant={alert.type}>{alert.message}</Alert>}
        <Form onSubmit={onSubmit}>
          <Form.Group className="mb-3" controlId="name">
            <Form.Label>Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={name}
              onChange={onChange}
              placeholder="Enter name"
              required
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={email}
              onChange={onChange}
              placeholder="Enter email"
              required
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="role">
            <Form.Label>User Role</Form.Label>
            <Form.Select 
              name="role" 
              value={role}
              onChange={onChange}
              disabled={isRoleDisabled}
            >
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
              <option value="warehouse_manager">Warehouse Manager</option>
              <option value="sales_rep">Sales Representative</option>
            </Form.Select>
            {isRoleDisabled && (
              <Form.Text className="text-muted">
                Admin and owner roles cannot be changed.
              </Form.Text>
            )}
          </Form.Group>
          <div className="d-grid gap-2 mt-4">
            <Button variant="primary" type="submit">
              Update User
            </Button>
            {onClose && (
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
            )}
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default UserEditForm; 