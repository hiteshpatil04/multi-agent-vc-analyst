import React from "react";
import { Table, Badge, Button, Form, InputGroup } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const statusColors = {
  uploaded: { bg: "#f1f5f9", text: "#475569" },
  processing: { bg: "var(--warning-light)", text: "var(--warning)" },
  analyzed: { bg: "var(--success-light)", text: "var(--success)" },
  failed: { bg: "var(--danger-light)", text: "var(--danger)" },
};

export default function RecentReportsTable({ startups, search, onSearchChange }) {
  const navigate = useNavigate();

  return (
    <div className="premium-table-container">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h5 className="mb-1" style={{ fontWeight: "700", letterSpacing: "-0.02em" }}>
            Recent Startup Reports
          </h5>
          <p className="text-muted small mb-0">Track recently analyzed startups and their metrics</p>
        </div>
        <InputGroup style={{ maxWidth: 300 }} className="shadow-sm rounded-3">
          <Form.Control
            placeholder="Search startups by name..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{ borderRadius: "8px", border: "1px solid var(--border-color)" }}
          />
        </InputGroup>
      </div>

      <Table responsive className="premium-table align-middle mb-0">
        <thead>
          <tr>
            <th>Startup Name</th>
            <th>Uploaded Deck File</th>
            <th>Workflow Status</th>
            <th>Upload Date</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {startups.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center text-muted py-5">
                <span style={{ fontSize: "2rem", display: "block", marginBottom: "0.5rem" }}>📁</span>
                No startups found. Upload a pitch deck to begin.
              </td>
            </tr>
          )}
          {startups.map((s) => {
            const colors = statusColors[s.status] || { bg: "#f1f5f9", text: "#475569" };

            return (
              <tr key={s.id}>
                <td>
                  <div className="fw-bold text-dark">{s.name}</div>
                </td>
                <td>
                  <span className="text-muted small font-monospace">{s.original_filename}</span>
                </td>
                <td>
                  <span 
                    className="badge text-uppercase font-semibold"
                    style={{ backgroundColor: colors.bg, color: colors.text, fontSize: "0.75rem" }}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="text-muted small">
                  {new Date(s.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="text-end">
                  <Button
                    size="sm"
                    variant={s.status === "analyzed" ? "primary" : "outline-secondary"}
                    disabled={s.status !== "analyzed"}
                    onClick={() => navigate(`/analysis/${s.id}`)}
                    style={{ borderRadius: "8px", padding: "0.375rem 1rem", fontSize: "0.85rem" }}
                  >
                    View Report
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}
