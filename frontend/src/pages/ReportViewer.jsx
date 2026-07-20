import React from "react";
import { useParams } from "react-router-dom";
import { Container } from "react-bootstrap";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { downloadReportUrl } from "../api/services";

export default function ReportViewer() {
  const { startupId } = useParams();
  const url = downloadReportUrl(startupId);

  return (
    <div>
      <Navbar />
      <div className="d-flex">
        <Sidebar />
        <div className="flex-grow-1 p-4 bg-light" style={{ minHeight: "calc(100vh - 56px)" }}>
          <Container fluid>
            <h4 className="mb-3">Investment Report — PDF Viewer</h4>
            <div className="bg-white rounded shadow-sm p-2" style={{ height: "80vh" }}>
              <iframe
                title="Investment Report"
                src={url}
                width="100%"
                height="100%"
                style={{ border: "none" }}
              />
            </div>
          </Container>
        </div>
      </div>
    </div>
  );
}
