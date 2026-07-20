import React from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatInterface from "../components/ChatInterface";

export default function AiChatPage() {
  const { startupId } = useParams();

  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-wrapper">
        <Sidebar />
        <main className="dashboard-main">
          <Container fluid className="px-0 mt-4">
            <Row className="justify-content-center">
              <Col lg={10} xl={8}>
                <ChatInterface startupId={startupId} />
              </Col>
            </Row>
          </Container>
        </main>
      </div>
    </div>
  );
}
