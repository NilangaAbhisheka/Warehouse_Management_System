import React, { useState, useContext } from 'react';
import { Container, Row, Col, Modal, Button } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import UserList from '../../components/users/UserList';
import UserForm from '../../components/users/UserForm';

const UserManagementPage = () => {
  const { user } = useContext(AuthContext);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Functions to handle modal displays
  const handleAddModalShow = () => setShowAddModal(true);
  const handleAddModalClose = () => setShowAddModal(false);
  
  const handleEditModalShow = (user) => {
    setCurrentUser(user);
    setShowEditModal(true);
  };
  
  const handleEditModalClose = () => {
    setCurrentUser(null);
    setShowEditModal(false);
  };

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h1>User Management</h1>
          <p className="lead">Manage system users and permissions</p>
        </Col>
      </Row>

      <Row>
        <Col>
          <UserList 
            onAdd={handleAddModalShow} 
            onEdit={handleEditModalShow} 
          />
        </Col>
      </Row>

      {/* Add User Modal */}
      <Modal
        show={showAddModal}
        onHide={handleAddModalClose}
        backdrop="static"
        keyboard={false}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <UserForm onClose={handleAddModalClose} />
        </Modal.Body>
      </Modal>

      {/* Edit User Modal - Could be implemented in a separate component */}
      <Modal
        show={showEditModal}
        onHide={handleEditModalClose}
        backdrop="static"
        keyboard={false}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Could implement a UserEditForm component here */}
          <p>Edit form for user: {currentUser?.name}</p>
          <Button variant="secondary" onClick={handleEditModalClose}>
            Close
          </Button>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default UserManagementPage; 