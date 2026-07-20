import React from "react";
import { Container, Card } from "react-bootstrap";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-wrapper">
        <Sidebar />
        <main className="dashboard-main">
          <Container fluid className="px-0 mt-4">
            <Card className="premium-card p-5 border-0 shadow-lg bg-white" style={{ maxWidth: 540, margin: "0 auto" }}>
              <h3 className="mb-4" style={{ fontWeight: "800", letterSpacing: "-0.03em" }}>
                👤 Investor Profile
              </h3>
              <div className="d-flex flex-column gap-3.5">
                <div>
                  <div className="text-muted small fw-semibold uppercase mb-1">Full Name</div>
                  <div className="fs-5 text-dark fw-bold">{user?.full_name}</div>
                </div>
                <hr className="my-2" style={{ borderColor: "var(--border-color)" }} />
                <div>
                  <div className="text-muted small fw-semibold uppercase mb-1">Email Address</div>
                  <div className="fs-5 text-dark fw-bold">{user?.email}</div>
                </div>
                <hr className="my-2" style={{ borderColor: "var(--border-color)" }} />
                <div>
                  <div className="text-muted small fw-semibold uppercase mb-1">Company / Fund Name</div>
                  <div className="fs-5 text-dark fw-bold">{user?.company || "—"}</div>
                </div>
              </div>
            </Card>
          </Container>
        </main>
      </div>
    </div>
  );
}
