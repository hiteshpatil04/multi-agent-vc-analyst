from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Startup(Base):
    __tablename__ = "startups"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    extracted_text_preview = Column(Text, nullable=True)
    status = Column(String, default="uploaded")  # uploaded -> processing -> analyzed -> failed
    collection_name = Column(String, nullable=True)  # Chroma collection for this deck
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", back_populates="startups")
    analysis = relationship("Analysis", back_populates="startup", uselist=False, cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="startup", cascade="all, delete-orphan")


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), unique=True, nullable=False)

    market_analysis = Column(Text)
    financial_analysis = Column(Text)
    product_analysis = Column(Text)
    competition_analysis = Column(Text)
    risk_analysis = Column(Text)

    investment_score = Column(Float)
    score_explanation = Column(Text)
    pros = Column(JSON)  # list[str]
    cons = Column(JSON)  # list[str]
    final_recommendation = Column(Text)
    executive_summary = Column(Text)

    report_pdf_path = Column(String, nullable=True)
    raw_agent_output = Column(JSON, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    startup = relationship("Startup", back_populates="analysis")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    role = Column(String, nullable=False)  # "user" | "assistant"
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    startup = relationship("Startup", back_populates="chat_messages")
