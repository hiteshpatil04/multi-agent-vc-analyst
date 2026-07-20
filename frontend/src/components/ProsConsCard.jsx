import React from "react";
import { Card, Col, Row } from "react-bootstrap";

export default function ProsConsCard({ pros = [], cons = [] }) {
  return (
    <Row className="g-3">
      <Col md={6}>
        <Card className="premium-card h-100 p-4 border-0 border-start border-success border-4 shadow-sm">
          <Card.Body className="p-0">
            <Card.Title className="text-success mb-3 fw-bold d-flex align-items-center gap-2">
              <span>🚀</span> Key Strengths & Catalysts
            </Card.Title>
            <ul className="d-flex flex-column gap-2.5 ps-0 mb-0" style={{ listStyle: "none" }}>
              {pros.map((p, i) => (
                <li 
                  key={i} 
                  className="d-flex align-items-start gap-2 text-muted small"
                  style={{ lineHeight: "1.5" }}
                >
                  <span className="text-success fw-bold" style={{ userSelect: "none" }}>•</span>
                  <span>{p}</span>
                </li>
              ))}
              {pros.length === 0 && (
                <li className="text-muted small italic">No specific strengths parsed.</li>
              )}
            </ul>
          </Card.Body>
        </Card>
      </Col>
      <Col md={6}>
        <Card className="premium-card h-100 p-4 border-0 border-start border-danger border-4 shadow-sm">
          <Card.Body className="p-0">
            <Card.Title className="text-danger mb-3 fw-bold d-flex align-items-center gap-2">
              <span>⚠️</span> Main Weaknesses & Risks
            </Card.Title>
            <ul className="d-flex flex-column gap-2.5 ps-0 mb-0" style={{ listStyle: "none" }}>
              {cons.map((c, i) => (
                <li 
                  key={i} 
                  className="d-flex align-items-start gap-2 text-muted small"
                  style={{ lineHeight: "1.5" }}
                >
                  <span className="text-danger fw-bold" style={{ userSelect: "none" }}>•</span>
                  <span>{c}</span>
                </li>
              ))}
              {cons.length === 0 && (
                <li className="text-muted small italic">No specific risks parsed.</li>
              )}
            </ul>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
