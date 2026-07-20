from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, engine
from app.api import auth, startups, reports, chat, decision_chat
from app.models.decision_chat import DecisionChatMessage

# Create tables (for demo/dev use; use Alembic migrations in production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Multi-Agent Venture Capital Analyst",
    description="AI platform for analyzing startup pitch decks with a multi-agent LangGraph pipeline and RAG.",
    version="1.0.0",
)


@app.on_event("startup")
def on_startup():
    try:
        from app.rag.vector_store import index_knowledge_base
        index_knowledge_base()
    except Exception as e:
        print("Failed to seed knowledge base on startup:", e)

# Parse allowed CORS origins from comma-separated string
origins = [origin.strip() for origin in settings.FRONTEND_ORIGIN.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(startups.router)
app.include_router(reports.router)
app.include_router(chat.router)
app.include_router(decision_chat.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Multi-Agent Venture Capital Analyst API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
