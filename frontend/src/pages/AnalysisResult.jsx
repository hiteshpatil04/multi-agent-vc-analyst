import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col, Button, Alert } from "react-bootstrap";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import LoadingSpinner from "../components/LoadingSpinner";
import InvestmentScoreCard from "../components/InvestmentScoreCard";
import ScoreExplanationCard from "../components/ScoreExplanationCard";
import ProsConsCard from "../components/ProsConsCard";
import AnalysisResultCards from "../components/AnalysisResultCards";
import { getAnalysis, getStartup, downloadReportUrl } from "../api/services";

export default function AnalysisResult() {
  const { startupId } = useParams();
  const [startup, setStartup] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [startupRes, analysisRes] = await Promise.all([
          getStartup(startupId),
          getAnalysis(startupId),
        ]);
        setStartup(startupRes.data);
        setAnalysis(analysisRes.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Could not load analysis.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [startupId]);

  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-wrapper">
        <Sidebar />
        <main className="dashboard-main">
          <Container fluid className="px-0">
            {loading && <LoadingSpinner label="Loading analysis..." />}
            {error && <Alert variant="danger" className="rounded-3 shadow-sm">{error}</Alert>}

            {analysis && startup && (
              <>
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
                  <div>
                    <h3 className="mb-1" style={{ fontWeight: "800", letterSpacing: "-0.03em" }}>
                      {startup.name}
                    </h3>
                    <p className="text-muted mb-0 small">Comprehensive Multi-Agent Investment Report</p>
                  </div>
                  <div className="d-flex gap-4">
                    <Button
                      variant="outline-primary"
                      href={`/chat/${startupId}`}
                      className="shadow-sm d-flex align-items-center gap-1.5"
                    >
                      💬 Ask AI Chat
                    </Button>
                    <Button
                      variant="success"
                      href={downloadReportUrl(startupId)}
                      target="_blank"
                      rel="noreferrer"
                      className="shadow-sm d-flex align-items-center gap-1.5"
                    >
                      ⬇ Download PDF
                    </Button>
                  </div>
                </div>

                <Row className="g-4 mb-4">
                  <Col lg={4}>
                    <InvestmentScoreCard
                      score={analysis.investment_score}
                      recommendation={analysis.final_recommendation}
                    />
                  </Col>
                  <Col lg={8}>
                    <ScoreExplanationCard explanation={analysis.score_explanation} />
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col>
                    <ProsConsCard pros={analysis.pros} cons={analysis.cons} />
                  </Col>
                </Row>

                <Row>
                  <Col>
                    <AnalysisResultCards analysis={analysis} />
                  </Col>
                </Row>
              </>
            )}
          </Container>
        </main>
      </div>
    </div>
  );
}
