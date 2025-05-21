import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';

const NotFound = () => {
  return (
    <Container className="text-center mt-5">
      <Row>
        <Col>
          <h1 className="display-1">404</h1>
          <h3 className="mb-4">Page Not Found</h3>
          <p className="lead mb-4">
            The page you are looking for does not exist or has been moved.
          </p>
          <Link to="/">
            <Button variant="primary">Back to Home</Button>
          </Link>
        </Col>
      </Row>
    </Container>
  );
};

export default NotFound; 