import React, { useState } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { useUser } from '../../context/user/UserContext';

const UserForm = ({ onClose, allowedRoles }) => {
  const { createUser } = useUser();
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password2: '',
    role: allowedRoles ? allowedRoles[0] : 'sales_rep'
  });

  const { name, email, password, password2, role } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (name === '' || email === '' || password === '') {
      setAlert({
        show: true,
        type: 'danger',
        message: 'Please fill in all required fields'
      });
      return;
    }
    
    if (password !== password2) {
      setAlert({
        show: true,
        type: 'danger',
        message: 'Passwords do not match'
      });
      return;
    }

    // Create user
    try {
      await createUser({
        name,
        email,
        password,
        role
      });

      setAlert({
        show: true,
        type: 'success',
        message: 'User created successfully'
      });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        password: '',
        password2: '',
        role: allowedRoles ? allowedRoles[0] : 'sales_rep'
      });
      
      // Close form after a delay if onClose is provided
      if (onClose) {
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (err) {
      setAlert({
        show: true,
        type: 'danger',
        message: err.response?.data?.message || 'Error creating user'
      });
    }
  };

  return (
    <Card className="mb-4">
      <Card.Body>
        <h2 className="text-center mb-4">Add New User</h2>
        {alert.show && (
          <Alert 
            variant={alert.type} 
            onClose={() => setAlert({ ...alert, show: false })} 
            dismissible
          >
            {alert.message}
          </Alert>
        )}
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
          <Form.Group className="mb-3" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              value={password}
              onChange={onChange}
              placeholder="Enter password"
              required
              minLength={6}
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="password2">
            <Form.Label>Confirm Password</Form.Label>
            <Form.Control
              type="password"
              name="password2"
              value={password2}
              onChange={onChange}
              placeholder="Confirm password"
              required
              minLength={6}
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="role">
            <Form.Label>User Role</Form.Label>
            <Form.Select 
              name="role" 
              value={role} 
              onChange={onChange}
            >
              {allowedRoles ? (
                allowedRoles.map(role => (
                  <option key={role} value={role}>
                    {role === 'warehouse_manager' ? 'Warehouse Manager' : 
                     role === 'sales_rep' ? 'Sales Representative' : 
                     role.charAt(0).toUpperCase() + role.slice(1)}
                  </option>
                ))
              ) : (
                <>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                  <option value="warehouse_manager">Warehouse Manager</option>
                  <option value="sales_rep">Sales Representative</option>
                </>
              )}
            </Form.Select>
          </Form.Group>
          <div className="d-grid gap-2 mt-4">
            <Button variant="primary" type="submit">
              Create User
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

export default UserForm; 