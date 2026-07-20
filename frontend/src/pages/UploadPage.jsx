import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import UploadComponent from "../components/UploadComponent";

export default function UploadPage() {
  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-wrapper">
        <Sidebar />
        <main className="dashboard-main">
          <Container fluid className="px-0">
            <Row className="justify-content-center mt-4">
              <Col lg={8} md={10}>
                <UploadComponent />
              </Col>
            </Row>
          </Container>
        </main>
      </div>
    </div>
  );
}
