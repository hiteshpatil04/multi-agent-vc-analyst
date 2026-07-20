import React, { useEffect, useRef, useState } from "react";
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from "react-bootstrap";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { getDecisionChatHistory, sendDecisionMessage, clearDecisionChatHistory } from "../api/services";

export default function DecisionChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const loadHistory = async () => {
    try {
      const { data } = await getDecisionChatHistory();
      setMessages(data);
    } catch (err) {
      setError("Failed to load conversation history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = async (e, customMessage = "") => {
    if (e) e.preventDefault();
    const queryText = customMessage || input;
    if (!queryText.trim()) return;

    setError("");
    setInput("");
    setSending(true);

    // Optimistically update UI
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", content: queryText, created_at: new Date() }
    ]);

    try {
      const { data } = await sendDecisionMessage(queryText);
      setMessages((prev) => [...prev, data]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: "❌ Sorry, the Decision Assistant encountered an error generating a recommendation. Please try again.",
          created_at: new Date()
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Are you sure you want to clear your conversation history?")) return;
    try {
      await clearDecisionChatHistory();
      setMessages([]);
    } catch {
      setError("Failed to clear chat history.");
    }
  };

  // Sugestion Prompt Templates
  const suggestions = [
    { label: "📊 Rank my startups by investment priority", query: "Can you analyze all my startups and rank them by investment priority? Include confidence scores and clear rationale." },
    { label: "⚖️ Compare market and product risks", query: "Please compare all my analyzed companies across their market potential and main risk factors side-by-side." },
    { label: "💰 Compare financial strength & efficiency", query: "Which of my startups has the strongest financial outlook and most efficient capital burn, and why?" },
    { label: "🧪 Defensibility & competitive moats", query: "Compare the technical and product moats of each startup to determine which has the strongest long-term defensibility." }
  ];

  // Helper to convert Markdown structures (bold, headings, bullet list) into JSX elements
  const renderFormattedContent = (text) => {
    if (!text) return null;
    const lines = text.split("\n");
    const boldRegex = /\*\*(.*?)\*\*/g;

    const parseBoldText = (str) => {
      const parts = [];
      let lastIdx = 0;
      let match;
      while ((match = boldRegex.exec(str)) !== null) {
        if (match.index > lastIdx) {
          parts.push(str.substring(lastIdx, match.index));
        }
        parts.push(<strong key={match.index} style={{ color: "var(--text-main)", fontWeight: "700" }}>{match[1]}</strong>);
        lastIdx = boldRegex.lastIndex;
      }
      if (lastIdx < str.length) {
        parts.push(str.substring(lastIdx));
      }
      return parts.length > 0 ? parts : str;
    };

    return lines.map((line, lineIdx) => {
      const trimmed = line.trim();
      
      // Render Headings
      if (trimmed.startsWith("### ")) {
        return (
          <h6 key={lineIdx} className="mt-3 mb-2 font-brand text-dark fw-bold" style={{ fontSize: "0.95rem" }}>
            {parseBoldText(trimmed.replace("### ", ""))}
          </h6>
        );
      }
      if (trimmed.startsWith("## ")) {
        return (
          <h5 key={lineIdx} className="mt-4 mb-2.5 font-brand text-dark fw-bold" style={{ fontSize: "1.1rem" }}>
            {parseBoldText(trimmed.replace("## ", ""))}
          </h5>
        );
      }
      if (trimmed.startsWith("# ")) {
        return (
          <h4 key={lineIdx} className="mt-4 mb-3 font-brand text-primary fw-extrabold" style={{ fontSize: "1.25rem" }}>
            {parseBoldText(trimmed.replace("# ", ""))}
          </h4>
        );
      }

      // Render bullet points
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const bulletText = trimmed.replace(/^[-*]\s+/, "");
        return (
          <li key={lineIdx} className="ms-3 mb-2 text-muted small" style={{ listStyle: "square", lineHeight: "1.6" }}>
            {parseBoldText(bulletText)}
          </li>
        );
      }

      // Skip completely empty lines
      if (!trimmed) {
        return <div key={lineIdx} className="my-2" />;
      }

      // Standard text line
      return (
        <p key={lineIdx} className="text-muted small mb-2" style={{ lineHeight: "1.6" }}>
          {parseBoldText(line)}
        </p>
      );
    });
  };

  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-wrapper">
        <Sidebar />
        <main className="dashboard-main d-flex flex-column">
          <Container fluid className="px-0 flex-grow-1 d-flex flex-column h-100">
            {/* Header info */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="mb-1" style={{ fontWeight: "800", letterSpacing: "-0.03em" }}>
                  🤖 AI Investment Decision Assistant
                </h3>
                <p className="text-muted mb-0 small">
                  Compare analyzed startups, compare risk matrices, and prioritize VC capital allocations
                </p>
              </div>
              {messages.length > 0 && (
                <Button variant="outline-secondary" size="sm" onClick={handleClear} className="shadow-sm">
                  🗑️ Clear Conversation
                </Button>
              )}
            </div>

            {error && <Alert variant="danger" className="rounded-3 shadow-sm mb-3">{error}</Alert>}

            {/* Chat conversation area */}
            <Card className="premium-card border-0 flex-grow-1 shadow-md mb-3 d-flex flex-column" style={{ overflow: "hidden" }}>
              <Card.Body className="d-flex flex-column p-4 h-100" style={{ minHeight: "350px", overflow: "hidden" }}>
                
                {/* Scrollable messages panel */}
                <div className="flex-grow-1 overflow-auto pe-2 mb-3">
                  {loading ? (
                    <div className="d-flex align-items-center justify-content-center h-100">
                      <Spinner animation="border" variant="primary" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="d-flex flex-column align-items-center justify-content-center text-center py-5 h-100">
                      <div className="fs-1 mb-3">🤖</div>
                      <h5 className="fw-bold text-dark">Welcome, Investor</h5>
                      <p className="text-muted small mx-auto mb-4" style={{ maxWidth: 460 }}>
                        I analyze and compare all the startups you have uploaded and run reports for. 
                        Ask me to rank your portfolio, run detailed side-by-side risk matrices, or explain which deal to prioritize.
                      </p>
                      
                      {/* Suggestion prompt boxes */}
                      <Row className="g-3 w-100 px-3" style={{ maxWidth: 760 }}>
                        {suggestions.map((s, idx) => (
                          <Col md={6} key={idx}>
                            <Card 
                              className="h-100 p-3 border-1 bg-light border-light hover-shadow-sm cursor-pointer"
                              style={{ 
                                cursor: "pointer", 
                                border: "1px solid var(--border-color)",
                                borderRadius: "12px",
                                transition: "all 0.2s"
                              }}
                              onClick={(e) => handleSend(e, s.query)}
                            >
                              <div className="fw-semibold text-dark small text-start">{s.label}</div>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`d-flex mb-3.5 ${m.role === "user" ? "justify-content-end" : "justify-content-start"}`}
                      >
                        <div
                          className={`p-3.5 shadow-sm`}
                          style={{
                            maxWidth: m.role === "user" ? "75%" : "85%",
                            borderRadius: "14px",
                            backgroundColor: m.role === "user" ? "var(--primary)" : "#ffffff",
                            color: m.role === "user" ? "#ffffff" : "var(--text-main)",
                            border: m.role === "user" ? "none" : "1px solid var(--border-color)"
                          }}
                        >
                          {m.role === "user" ? (
                            <p className="mb-0 small fw-medium">{m.content}</p>
                          ) : (
                            renderFormattedContent(m.content)
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  {sending && (
                    <div className="d-flex justify-content-start mb-3">
                      <div 
                        className="p-3 shadow-sm bg-white rounded-4"
                        style={{ border: "1px solid var(--border-color)" }}
                      >
                        <div className="d-flex align-items-center gap-2 text-primary small">
                          <Spinner size="sm" animation="grow" variant="primary" />
                          <span>AI Decision Assistant is analyzing your portfolio...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                <Form onSubmit={(e) => handleSend(e)} className="d-flex gap-4">
                  <Form.Control
                    placeholder="Ask comparative questions (e.g. 'Compare the risk matrices of Startup A and B' or 'Which company is best to invest in?')..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={sending || loading}
                    className="p-3"
                    style={{ borderRadius: "10px", border: "1px solid var(--border-color)" }}
                  />
                  <Button 
                    type="submit" 
                    disabled={sending || loading || !input.trim()}
                    variant="primary"
                    className="px-4 shadow-sm"
                    style={{ borderRadius: "10px", fontWeight: "600" }}
                  >
                    Ask Assistant
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Container>
        </main>
      </div>
    </div>
  );
}
