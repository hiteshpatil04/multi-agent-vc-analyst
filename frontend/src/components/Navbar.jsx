import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Navbar as BsNavbar, Nav, Container, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <BsNavbar bg="white" expand="lg" className="premium-navbar shadow-sm align-items-center">
      <Container fluid className="px-0 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-4">
          <BsNavbar.Brand as={Link} to="/dashboard" className="fw-bold d-flex align-items-center gap-2">
            <span style={{ fontSize: "1.6rem" }}>🧠</span>
            <span className="fw-extrabold" style={{ letterSpacing: "-0.03em" }}>VC Analyst</span>
          </BsNavbar.Brand>

          {user && (
            <Nav className="d-none d-lg-flex align-items-center gap-3">
              <Nav.Link as={Link} to="/dashboard" className="fw-semibold px-2 text-muted">
                Dashboard
              </Nav.Link>
              <Nav.Link as={Link} to="/decision-assistant" className="fw-semibold px-2 text-muted">
                🤖 AI Decision Assistant
              </Nav.Link>
              <Nav.Link as={Link} to="/upload" className="fw-semibold px-2 text-muted">
                Upload Deck
              </Nav.Link>
            </Nav>
          )}
        </div>
        
        <BsNavbar.Toggle aria-controls="main-navbar" />
        <BsNavbar.Collapse id="main-navbar" className="justify-content-end">
          {user && (
            <Nav className="align-items-center gap-3 mt-3 mt-lg-0">
              <span className="text-muted fw-medium small">
                Investor: <strong className="text-dark">{user.full_name}</strong>
              </span>
              <Button 
                variant="outline-danger" 
                size="sm" 
                onClick={handleLogout}
                style={{ borderRadius: "8px", fontWeight: "500" }}
              >
                Logout
              </Button>
            </Nav>
          )}
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
