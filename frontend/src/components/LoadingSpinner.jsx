import React from "react";
import { Spinner } from "react-bootstrap";

export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <Spinner animation="border" role="status" variant="primary" />
      <span className="mt-2 text-muted">{label}</span>
    </div>
  );
}
