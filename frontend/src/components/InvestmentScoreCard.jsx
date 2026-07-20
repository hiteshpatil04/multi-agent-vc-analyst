import React from "react";
import { Card } from "react-bootstrap";

function scoreColor(score) {
  if (score >= 75) return "var(--success)";
  if (score >= 50) return "var(--warning)";
  return "var(--danger)";
}

export default function InvestmentScoreCard({ score = 0, recommendation }) {
  const radius = 68;
  const stroke = 10;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const displayScore = score !== null && score !== undefined ? score : 0;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  return (
    <Card className="premium-card text-center h-100 p-4 border-0 shadow-sm bg-white">
      <Card.Body className="d-flex flex-column align-items-center justify-content-between h-100 p-0">
        {/* Title strictly at the top */}
        <h6 className="text-uppercase tracking-wider small fw-bold text-muted mb-3" style={{ fontSize: "0.8rem" }}>
          Investment Score
        </h6>
        
        {/* Perfectly centered SVG Circular Progress Ring */}
        <div style={{ position: "relative", width: 136, height: 136 }} className="my-2">
          <svg height={136} width={136}>
            {/* Background track circle */}
            <circle
              stroke="#f1f5f9"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={68}
              cy={68}
            />
            {/* Foreground animated progress circle */}
            <circle
              stroke={scoreColor(displayScore)}
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={circumference + ' ' + circumference}
              style={{ strokeDashoffset, transition: "stroke-dashoffset 0.6s ease-in-out" }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={68}
              cy={68}
              transform="rotate(-90 68 68)"
            />
          </svg>
          {/* Absolute centered text content inside the circular ring */}
          <div 
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center"
            }}
          >
            <div 
              className="fw-bold font-brand text-dark" 
              style={{ fontSize: "2.4rem", letterSpacing: "-0.03em", lineHeight: 1 }}
            >
              {displayScore.toFixed(0)}
            </div>
            <div className="text-muted small fw-medium" style={{ marginTop: "2px", fontSize: "0.75rem" }}>
              out of 100
            </div>
          </div>
        </div>

        {/* Recommendation badge at the bottom */}
        <div 
          className="badge mt-3 py-2 px-3 shadow-sm text-uppercase"
          style={{ 
            backgroundColor: scoreColor(displayScore) + "15", 
            color: scoreColor(displayScore),
            border: `1px solid ${scoreColor(displayScore)}33`,
            borderRadius: "8px",
            fontSize: "0.8rem",
            whiteSpace: "normal",
            lineHeight: "1.4",
            display: "inline-block",
            maxWidth: "100%",
            wordBreak: "break-word"
          }}
        >
          {recommendation || "Needs Review"}
        </div>
      </Card.Body>
    </Card>
  );
}
