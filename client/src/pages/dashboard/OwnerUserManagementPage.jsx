import React, { useState, useContext } from 'react';
import { Container, Row, Col, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import UserList from '../../components/users/UserList';
import UserForm from '../../components/users/UserForm';
import UserEditForm from '../../components/users/UserEditForm';

const OwnerUserManagementPage = () => {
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
          <p className="lead">Manage your business users and permissions</p>
        </Col>
      </Row>

      <Row>
        <Col>
          <UserList 
            onAdd={handleAddModalShow} 
            onEdit={handleEditModalShow}
            allowedRoles={['warehouse_manager', 'sales_rep']} // Owners can only manage warehouse managers and sales reps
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
          <UserForm 
            onClose={handleAddModalClose}
            allowedRoles={['warehouse_manager', 'sales_rep']} // Owners can only create warehouse managers and sales reps
          />
        </Modal.Body>
      </Modal>

      {/* Edit User Modal */}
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
          <UserEditForm 
            user={currentUser} 
            onClose={handleEditModalClose}
            allowedRoles={['warehouse_manager', 'sales_rep']} // Owners can only edit warehouse managers and sales reps
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default OwnerUserManagementPage; 