import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DashboardCards from "../components/DashboardCards";
import RecentReportsTable from "../components/RecentReportsTable";
import LoadingSpinner from "../components/LoadingSpinner";
import { getDashboardStats, listStartups } from "../api/services";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [startups, setStartups] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async (searchTerm = "") => {
    const [statsRes, startupsRes] = await Promise.all([
      getDashboardStats(),
      listStartups(searchTerm),
    ]);
    setStats(statsRes.data);
    setStartups(startupsRes.data);
  };

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadData(search);
    }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-wrapper">
        <Sidebar />
        <main className="dashboard-main">
          <Container fluid className="px-0">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="mb-1" style={{ fontWeight: "800", letterSpacing: "-0.03em" }}>
                  Investor Dashboard
                </h3>
                <p className="text-muted mb-0 small">Overview of your startup analysis pipeline</p>
              </div>
              <Button as={Link} to="/upload" variant="primary" className="shadow-sm">
                + Upload New Deck
              </Button>
            </div>

            {loading ? (
              <LoadingSpinner />
            ) : (
              <>
                <DashboardCards stats={stats} />
                <Row className="g-0">
                  <Col>
                    <RecentReportsTable
                      startups={startups}
                      search={search}
                      onSearchChange={setSearch}
                    />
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
