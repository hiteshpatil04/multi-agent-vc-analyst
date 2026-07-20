import React from "react";
import { Card, Row, Col } from "react-bootstrap";

const cardConfig = [
  { key: "total_startups", label: "Startups Analyzed", icon: "🏢", color: "#4f46e5" },
  { key: "average_score", label: "Avg Investment Score", icon: "⭐", color: "#06b6d4" },
  { key: "analyzed_count", label: "Completed Reports", icon: "✅", color: "#10b981" },
  { key: "processing_count", label: "In Progress", icon: "⏳", color: "#f59e0b" },
];

export default function DashboardCards({ stats }) {
  if (!stats) return null;

  return (
    <Row className="g-3 mb-4">
      {cardConfig.map((cfg) => {
        const val = stats[cfg.key];
        const displayVal = cfg.key === "average_score" && val?.toFixed ? val.toFixed(1) : val;

        return (
          <Col lg={3} sm={6} key={cfg.key}>
            <Card className="premium-card h-100">
              <Card.Body className="d-flex flex-column align-items-start p-4">
                <div
                  className="stat-card-icon"
                  style={{ backgroundColor: `${cfg.color}15`, color: cfg.color }}
                >
                  {cfg.icon}
                </div>
                <div className="stat-card-value text-dark">{displayVal}</div>
                <div className="stat-card-label">{cfg.label}</div>
              </Card.Body>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
}
