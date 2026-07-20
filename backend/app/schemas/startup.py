from pydantic import BaseModel
from datetime import datetime


class StartupOut(BaseModel):
    id: int
    name: str
    original_filename: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class AnalysisOut(BaseModel):
    id: int
    startup_id: int
    market_analysis: str | None
    financial_analysis: str | None
    product_analysis: str | None
    competition_analysis: str | None
    risk_analysis: str | None
    investment_score: float | None
    score_explanation: str | None
    pros: list[str] | None
    cons: list[str] | None
    final_recommendation: str | None
    executive_summary: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_startups: int
    average_score: float
    analyzed_count: int
    processing_count: int


class ChatRequest(BaseModel):
    message: str


class ChatMessageOut(BaseModel):
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True
