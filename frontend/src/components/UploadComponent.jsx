import React, { useState } from "react";
import { Form, Button, ProgressBar, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { uploadPitchDeck, analyzeStartup } from "../api/services";

export default function UploadComponent() {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState(""); // uploading | analyzing | ""
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError("");

    try {
      setStatus("uploading");
      const { data: startup } = await uploadPitchDeck(file, (evt) => {
        setProgress(Math.round((evt.loaded * 100) / evt.total));
      });

      setStatus("analyzing");
      await analyzeStartup(startup.id);

      navigate(`/analysis/${startup.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Upload or analysis failed. Please try again.");
      setStatus("");
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="premium-card p-5 border-0 shadow-lg bg-white">
      <h3 className="mb-2" style={{ fontWeight: "800", letterSpacing: "-0.03em" }}>
        Upload Startup Pitch Deck
      </h3>
      <p className="text-muted small mb-4" style={{ lineHeight: "1.5" }}>
        Upload a PDF pitch deck. Our multi-agent AI pipeline will automatically ingest the content,
        perform comprehensive market, financial, product, competition, and risk analysis,
        and generate a detailed investment decision report.
      </p>

      {error && <Alert variant="danger" className="rounded-3">{error}</Alert>}

      <Form.Group controlId="pitchDeckFile" className="mb-4">
        <Form.Label className="fw-semibold text-dark mb-2">Pitch Deck File (PDF format)</Form.Label>
        <Form.Control
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          disabled={!!status}
          className="p-3"
          style={{ 
            borderRadius: "10px", 
            border: "1px dashed var(--border-color)", 
            backgroundColor: "#f8fafc" 
          }}
        />
      </Form.Group>

      {status === "uploading" && (
        <div className="mb-4">
          <div className="d-flex justify-content-between text-muted small mb-1.5 fw-medium">
            <span>Uploading pitch deck...</span>
            <span>{progress}%</span>
          </div>
          <ProgressBar now={progress} className="mb-3" animated style={{ height: "8px", borderRadius: "4px" }} />
        </div>
      )}
      
      {status === "analyzing" && (
        <div className="mb-4 p-4 rounded-3 text-center" style={{ backgroundColor: "var(--primary-light)" }}>
          <div className="spinner-border spinner-border-sm text-primary mb-2" role="status"></div>
          <div className="fw-semibold text-primary mb-1">🤖 Ingesting & Analyzing Deck</div>
          <p className="text-muted small mb-0">
            Our specialized agents (Market, Financial, Product, Competition, Risk) are building consensus...
          </p>
        </div>
      )}

      <Button 
        type="submit" 
        variant="primary" 
        disabled={!file || !!status}
        className="w-100 py-3 shadow-md"
        style={{ borderRadius: "10px", fontWeight: "600", fontSize: "1.05rem" }}
      >
        {status === "uploading" && "Uploading..."}
        {status === "analyzing" && "Analyzing..."}
        {!status && "Upload & Analyze Deck"}
      </Button>
    </Form>
  );
}
