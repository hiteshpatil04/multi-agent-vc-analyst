import React from "react";
import { Card } from "react-bootstrap";

export default function ScoreExplanationCard({ explanation }) {
  return (
    <Card className="premium-card h-100 p-4 border-0">
      <Card.Body className="p-0">
        <Card.Title 
          className="mb-3"
          style={{ fontWeight: "700", letterSpacing: "-0.01em", color: "var(--text-main)" }}
        >
          🔍 Score Summary & Recommendation Logic
        </Card.Title>
        <Card.Text 
          className="text-muted" 
          style={{ 
            whiteSpace: "pre-line", 
            fontSize: "0.95rem", 
            lineHeight: "1.6",
            fontWeight: "400"
          }}
        >
          {explanation || "No explanation available."}
        </Card.Text>
      </Card.Body>
    </Card>
  );
}
