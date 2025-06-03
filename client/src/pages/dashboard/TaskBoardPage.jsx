import React, { useState, useContext } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Badge } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import './TaskBoardPage.css';

const TaskBoardPage = () => {
  const { user } = useContext(AuthContext);
  const [showAddModal, setShowAddModal] = useState(false);
  const [columns, setColumns] = useState({
    todo: {
      title: 'To Do',
      items: []
    },
    inProgress: {
      title: 'In Progress',
      items: []
    },
    completed: {
      title: 'Completed',
      items: []
    }
  });
  
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    department: '',
    priority: 'medium',
    dueDate: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTask({
      ...newTask,
      [name]: value
    });
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const task = {
      ...newTask,
      id: Date.now().toString(),
      status: 'todo',
      createdAt: new Date().toISOString()
    };
    
    setColumns({
      ...columns,
      todo: {
        ...columns.todo,
        items: [...columns.todo.items, task]
      }
    });
    
    setShowAddModal(false);
    setNewTask({
      title: '',
      description: '',
      assignedTo: '',
      department: '',
      priority: 'medium',
      dueDate: ''
    });
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination } = result;
    
    if (source.droppableId === destination.droppableId) {
      const column = columns[source.droppableId];
      const copiedItems = [...column.items];
      const [removed] = copiedItems.splice(source.index, 1);
      copiedItems.splice(destination.index, 0, removed);
      
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...column,
          items: copiedItems
        }
      });
    } else {
      const sourceColumn = columns[source.droppableId];
      const destColumn = columns[destination.droppableId];
      const sourceItems = [...sourceColumn.items];
      const destItems = [...destColumn.items];
      const [removed] = sourceItems.splice(source.index, 1);
      destItems.splice(destination.index, 0, removed);
      
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...sourceColumn,
          items: sourceItems
        },
        [destination.droppableId]: {
          ...destColumn,
          items: destItems
        }
      });
    }
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      high: 'danger',
      medium: 'warning',
      low: 'info'
    };
    return <Badge bg={variants[priority]}>{priority}</Badge>;
  };

  return (
    <Container fluid className="task-board-page">
      <Row className="mb-4">
        <Col>
          <h1>Task Board</h1>
          <p className="lead">Manage and track department tasks</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => setShowAddModal(true)}
          >
            <i className="fas fa-plus-circle me-2"></i>
            Add Task
          </Button>
        </Col>
      </Row>

      <DragDropContext onDragEnd={onDragEnd}>
        <Row>
          {Object.entries(columns).map(([columnId, column]) => (
            <Col key={columnId} md={4}>
              <Card className="mb-4">
                <Card.Header className={`bg-light text-dark ${columnId}-header`}>
                  <h5 className="mb-0">{column.title}</h5>
                </Card.Header>
                <Droppable droppableId={columnId}>
                  {(provided) => (
                    <Card.Body
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="task-column"
                    >
                      {column.items.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided) => (
                            <Card
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="task-card mb-2"
                            >
                              <Card.Body>
                                <Card.Title>{task.title}</Card.Title>
                                <Card.Text>{task.description}</Card.Text>
                                <div className="task-meta">
                                  <small className="text-muted">
                                    Assigned to: {task.assignedTo}
                                  </small>
                                  <div>
                                    {getPriorityBadge(task.priority)}
                                    <Badge bg="secondary" className="ms-2">
                                      {task.department}
                                    </Badge>
                                  </div>
                                </div>
                              </Card.Body>
                            </Card>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </Card.Body>
                  )}
                </Droppable>
              </Card>
            </Col>
          ))}
        </Row>
      </DragDropContext>

      {/* Add Task Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Task</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddTask}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Task Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={newTask.title}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={newTask.description}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Assigned To</Form.Label>
              <Form.Control
                type="text"
                name="assignedTo"
                value={newTask.assignedTo}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Department</Form.Label>
              <Form.Select
                name="department"
                value={newTask.department}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Department</option>
                <option value="Warehouse">Warehouse</option>
                <option value="Sales">Sales</option>
                <option value="Logistics">Logistics</option>
                <option value="Management">Management</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Priority</Form.Label>
              <Form.Select
                name="priority"
                value={newTask.priority}
                onChange={handleInputChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Due Date</Form.Label>
              <Form.Control
                type="date"
                name="dueDate"
                value={newTask.dueDate}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Task
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default TaskBoardPage; 