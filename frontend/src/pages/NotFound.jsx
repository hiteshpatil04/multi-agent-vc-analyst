import React from "react";
import { Link } from "react-router-dom";
import { Container, Button } from "react-bootstrap";

export default function NotFound() {
  return (
    <Container className="text-center py-5">
      <h1 className="display-3">404</h1>
      <p className="text-muted mb-4">Page not found.</p>
      <Button as={Link} to="/dashboard" variant="primary">
        Back to Dashboard
      </Button>
    </Container>
  );
}
