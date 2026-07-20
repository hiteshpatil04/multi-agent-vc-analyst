import React from "react";
import { Card, Row, Col } from "react-bootstrap";

const sections = [
  { key: "market_analysis", label: "📈 Market Analysis", accentColor: "var(--primary)" },
  { key: "financial_analysis", label: "💰 Financial Analysis", accentColor: "var(--success)" },
  { key: "product_analysis", label: "🧪 Product Analysis", accentColor: "var(--info)" },
  { key: "competition_analysis", label: "⚔️ Competition Analysis", accentColor: "var(--warning)" },
  { key: "risk_analysis", label: "🚨 Risk Analysis", accentColor: "var(--danger)" },
];

export default function AnalysisResultCards({ analysis }) {
  return (
    <div className="d-flex flex-column gap-4 mb-4">
      {sections.map((s) => (
        <Card 
          key={s.key} 
          className="premium-card p-4 border-0 shadow-sm bg-white"
          style={{ borderTop: `4px solid ${s.accentColor}` }}
        >
          <Card.Body className="p-0">
            <Card.Title 
              className="fw-bold mb-3 d-flex align-items-center gap-2"
              style={{ color: "var(--text-main)", fontSize: "1.15rem" }}
            >
              {s.label}
            </Card.Title>
            <div 
              className="text-muted" 
              style={{ 
                lineHeight: "1.7", 
                fontSize: "0.95rem", 
                whiteSpace: "pre-line",
                fontWeight: "400"
              }}
            >
              {analysis[s.key] || "No analysis available for this section."}
            </div>
          </Card.Body>
        </Card>
      ))}
    </div>
  );
}
