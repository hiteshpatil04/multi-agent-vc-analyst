import React, { useEffect, useRef, useState } from "react";
import { Card, Form, Button, Spinner } from "react-bootstrap";
import { getChatHistory, sendChatMessage } from "../api/services";

export default function ChatInterface({ startupId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadHistory = async () => {
    const { data } = await getChatHistory(startupId);
    setMessages(data);
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const question = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question, created_at: new Date() }]);
    setSending(true);
    try {
      const { data } = await sendChatMessage(startupId, question);
      setMessages((prev) => [...prev, data]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, something went wrong answering that.", created_at: new Date() },
      ]);
    } finally {
      setSending(false);
    }
  };

  const suggestions = [
    "Why did this startup get this investment score?",
    "What are the biggest risks?",
    "Should I invest in this startup?",
    "What could improve this startup's score?",
  ];

  return (
    <Card className="shadow-sm border-0">
      <Card.Body className="d-flex flex-column" style={{ height: 500 }}>
        <Card.Title>💬 Ask the AI Analyst</Card.Title>

        <div className="flex-grow-1 overflow-auto my-2 px-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`d-flex mb-2 ${m.role === "user" ? "justify-content-end" : "justify-content-start"}`}
            >
              <div
                className={`p-2 px-3 rounded-3 ${m.role === "user" ? "bg-primary text-white" : "bg-light text-dark"}`}
                style={{ maxWidth: "75%" }}
              >
                {m.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="d-flex justify-content-start mb-2">
              <div className="p-2 px-3 rounded-3 bg-light">
                <Spinner size="sm" animation="border" /> Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {messages.length === 0 && (
          <div className="mb-2 d-flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <Button key={s} size="sm" variant="outline-secondary" onClick={() => setInput(s)}>
                {s}
              </Button>
            ))}
          </div>
        )}

        <Form onSubmit={handleSend} className="d-flex gap-2">
          <Form.Control
            placeholder="Ask about this startup's analysis..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
          />
          <Button type="submit" disabled={sending || !input.trim()}>
            Send
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
}
