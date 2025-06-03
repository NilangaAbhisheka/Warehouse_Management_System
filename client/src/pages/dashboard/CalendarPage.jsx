import React, { useState, useContext } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert } from 'react-bootstrap';
import { AuthContext } from '../../context/auth/AuthContext';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarPage.css';

const CalendarPage = () => {
  const { user } = useContext(AuthContext);
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    date: new Date(),
  });

  const handleDateChange = (newDate) => {
    setDate(newDate);
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    const event = {
      ...newEvent,
      id: Date.now(),
      date: date,
    };
    setEvents([...events, event]);
    setShowAddModal(false);
    setNewEvent({
      title: '',
      description: '',
      startTime: '',
      endTime: '',
      date: new Date(),
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent({
      ...newEvent,
      [name]: value,
    });
  };

  const getEventsForDate = (date) => {
    return events.filter(
      (event) => event.date.toDateString() === date.toDateString()
    );
  };

  return (
    <Container fluid className="calendar-page">
      <Row className="mb-4">
        <Col>
          <h1>Owner Calendar</h1>
          <p className="lead">Schedule and manage your events</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => setShowAddModal(true)}
          >
            <i className="fas fa-plus-circle me-2"></i>
            Add Event
          </Button>
        </Col>
      </Row>

      <Row>
        <Col lg={8} className="mb-4">
          <Card>
            <Card.Body>
              <Calendar
                onChange={handleDateChange}
                value={date}
                className="w-100"
                tileContent={({ date }) => {
                  const dayEvents = getEventsForDate(date);
                  return dayEvents.length > 0 ? (
                    <div className="event-dot"></div>
                  ) : null;
                }}
              />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card>
            <Card.Body>
              <h5>Events for {date.toDateString()}</h5>
              <div className="events-list">
                {getEventsForDate(date).length > 0 ? (
                  getEventsForDate(date).map((event) => (
                    <div key={event.id} className="event-item">
                      <h6>{event.title}</h6>
                      <p className="mb-1">{event.description}</p>
                      <small className="text-muted">
                        {event.startTime} - {event.endTime}
                      </small>
                    </div>
                  ))
                ) : (
                  <p className="text-muted">No events scheduled for this date</p>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add Event Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Event</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddEvent}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Event Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={newEvent.title}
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
                value={newEvent.description}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Row>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Start Time</Form.Label>
                  <Form.Control
                    type="time"
                    name="startTime"
                    value={newEvent.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>End Time</Form.Label>
                  <Form.Control
                    type="time"
                    name="endTime"
                    value={newEvent.endTime}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Event
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default CalendarPage; 