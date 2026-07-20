# Multi-Agent Venture Capital Analyst

An AI platform that analyzes startup pitch decks (PDF) using a multi-agent
LangGraph pipeline and Retrieval-Augmented Generation (RAG), producing an
explainable Investment Score, pros/cons, a downloadable PDF report, and an
AI chat assistant that can answer questions about the analysis.

## Overview

A user registers, logs in, and uploads a startup pitch deck PDF. The backend
extracts and chunks the text (PyMuPDF), embeds it into ChromaDB, and runs it
through a LangGraph workflow of five specialist agents (Market, Financial,
Product, Competition, Risk) followed by an Investment Committee agent that
synthesizes everything into a 0-100 investment score, a plain-language score
explanation (what raised/lowered the score), pros, cons, an executive
summary, and a final recommendation. A ReportLab-generated PDF report is
produced and stored, and the report + pitch deck are indexed for a RAG-backed
chat feature so investors can ask follow-up questions grounded in the actual
source material.

## Features

- JWT authentication (register / login / protected routes / logout)
- Investor dashboard: total startups analyzed, average score, recent
  reports, search & filter, view/download past reports
- PDF pitch deck upload with progress feedback
- Multi-agent AI analysis (LangGraph): Market, Financial, Product,
  Competition, Risk agents + an Investment Committee synthesis agent
- Explainable 0-100 Investment Score with a plain-language explanation of
  which factors raised/lowered it
- Pros & Cons summary
- Full investment report (Executive Summary, Market/Financial/Product/
  Competition/Risk Analysis, Score Explanation, Pros, Cons, Final
  Recommendation), downloadable as PDF (ReportLab)
- RAG pipeline over the pitch deck, generated report, and a shared VC
  knowledge base (industry benchmarks) using ChromaDB
- AI chat assistant scoped to each startup's analysis, grounded via RAG
- Dockerized: Postgres + FastAPI backend + Vite/React frontend

## Tech Stack

**Frontend:** React (Vite), React Router DOM, Bootstrap 5 / react-bootstrap,
Axios, Recharts

**Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT (python-jose + passlib),
LangChain, LangGraph, ChromaDB, PyMuPDF, ReportLab, Docker

## Architecture

```
vc-analyst/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app entrypoint
│   │   ├── core/                   # config, db session, security/JWT, LLM client
│   │   ├── models/                 # SQLAlchemy models (User, Startup, Analysis, ChatMessage)
│   │   ├── schemas/                # Pydantic request/response schemas
│   │   ├── api/                    # auth, startups, reports, chat routers
│   │   ├── pdf/                    # PyMuPDF extraction + chunking
│   │   ├── rag/                    # ChromaDB vector store + knowledge base seed
│   │   ├── agents/                 # specialist agents + investment committee agent
│   │   ├── graph/                  # LangGraph workflow wiring all agents together
│   │   ├── reports/                # ReportLab PDF report generator
│   │   ├── chat/                   # RAG-grounded chat service
│   │   └── prompts/                # All agent system prompts
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/                  # Login, Register, Dashboard, Upload, AnalysisResult,
│   │   │                             ReportViewer, AiChatPage, Profile, NotFound
│   │   ├── components/             # Navbar, Sidebar, DashboardCards, UploadComponent,
│   │   │                             InvestmentScoreCard, ScoreExplanationCard,
│   │   │                             ProsConsCard, AnalysisResultCards,
│   │   │                             RecentReportsTable, ChatInterface, LoadingSpinner
│   │   ├── context/AuthContext.jsx
│   │   ├── routes/ProtectedRoute.jsx
│   │   └── api/                    # axios client + typed service functions
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
└── docker-compose.yml
```

### Multi-agent workflow (LangGraph)

```
retrieve_context (RAG: pitch deck collection + shared knowledge base)
        │
   market_agent → financial_agent → product_agent → competition_agent → risk_agent
        │
  investment_committee_agent  (score, explanation, pros, cons, recommendation)
```

The current build runs specialist agents sequentially for simplicity and
easy debugging of intermediate state. For higher throughput, change the
edges in `backend/app/graph/workflow.py` to fan the five specialist nodes
out from `retrieve_context` in parallel and fan them back into
`investment_committee`.

## Installation

### Option A — Docker Compose (recommended)

```bash
git clone <this-repo>
cd vc-analyst
cp backend/.env.example backend/.env
# edit backend/.env and set OPENAI_API_KEY (or point LLM client at another provider)

docker compose up --build
```

- Backend: http://localhost:8000 (docs at `/docs`)
- Frontend: http://localhost:5173
- Postgres: localhost:5432

### Option B — Run locally

**Backend**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # edit values, point DATABASE_URL at a local Postgres
uvicorn app.main:app --reload
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_BASE_URL
npm run dev
```

## Environment Variables

See `backend/.env.example` and `frontend/.env.example`. Key backend
variables: `DATABASE_URL`, `SECRET_KEY`, `OPENAI_API_KEY`, `LLM_MODEL`,
`EMBEDDING_MODEL`, `CHROMA_PERSIST_DIR`, `UPLOAD_DIR`, `REPORTS_DIR`,
`FRONTEND_ORIGIN`.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Current authenticated user |
| POST | `/api/startups/upload` | Upload a pitch deck PDF |
| POST | `/api/startups/{id}/analyze` | Run the multi-agent analysis pipeline |
| GET | `/api/startups/` | List startups (supports `?search=`) |
| GET | `/api/startups/{id}` | Get a startup |
| GET | `/api/startups/{id}/analysis` | Get the generated analysis |
| GET | `/api/startups/dashboard/stats` | Dashboard summary stats |
| GET | `/api/reports/{id}/download` | Download the PDF investment report |
| POST | `/api/chat/{id}` | Ask the RAG chat assistant a question |
| GET | `/api/chat/{id}/history` | Chat history for a startup |

Full interactive docs are auto-generated by FastAPI at `/docs`.

## Workflow Summary

1. User registers/logs in (JWT issued).
2. User uploads a pitch deck PDF → stored on disk, `Startup` row created.
3. User triggers analysis → PyMuPDF extracts text → text is chunked and
   embedded into a per-startup ChromaDB collection.
4. The LangGraph workflow retrieves relevant chunks (RAG), runs the five
   specialist agents, then the Investment Committee agent synthesizes the
   final score, explanation, pros/cons, and recommendation.
5. Results are persisted to PostgreSQL; a PDF report is generated via
   ReportLab; the report's sections are also embedded into Chroma for chat.
6. User views the dashboard/report, downloads the PDF, or opens the AI Chat
   to ask grounded follow-up questions.

## Notes on Production-Readiness

This build is a complete, runnable reference implementation of the full
architecture you asked for. A few things to harden before real production
use:
- Swap `Base.metadata.create_all` in `main.py` for proper Alembic migrations.
- Move PDF/report file storage to S3 (or similar) instead of local disk.
- Make `/api/startups/{id}/analyze` an async background job (e.g. Celery/RQ)
  rather than a synchronous request for large decks or slower LLMs.
- Add rate limiting and input size limits on uploads.
- Parallelize the five specialist agents in `graph/workflow.py` for latency.
- Add automated tests (pytest for backend, Vitest/RTL for frontend).
