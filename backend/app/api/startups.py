import os
import shutil
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.startup import Startup, Analysis
from app.schemas.startup import StartupOut, AnalysisOut, DashboardStats

from app.pdf.extractor import extract_text_from_pdf, chunk_text
from app.rag.vector_store import index_chunks
from app.graph.workflow import run_vc_analysis
from app.reports.pdf_report import generate_investment_report_pdf
from app.chat.chat_service import index_report_for_chat

router = APIRouter(prefix="/api/startups", tags=["Startups"])


@router.post("/upload", response_model=StartupOut)
def upload_pitch_deck(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    unique_name = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_name)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    startup_name = os.path.splitext(file.filename)[0].replace("_", " ").title()

    startup = Startup(
        owner_id=current_user.id,
        name=startup_name,
        original_filename=file.filename,
        file_path=file_path,
        status="uploaded",
    )
    db.add(startup)
    db.commit()
    db.refresh(startup)

    collection_name = f"startup_{startup.id}"
    startup.collection_name = collection_name
    db.commit()

    return startup


@router.post("/{startup_id}/analyze", response_model=AnalysisOut)
def analyze_startup(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = _get_owned_startup(startup_id, db, current_user)

    if startup.status == "processing":
        raise HTTPException(status_code=409, detail="Analysis already in progress")

    try:
        startup.status = "processing"
        db.commit()

        # 1. Extract + chunk + embed (RAG ingestion)
        text = extract_text_from_pdf(startup.file_path)
        startup.extracted_text_preview = text[:2000]
        chunks = chunk_text(text)
        index_chunks(startup.collection_name, chunks, metadata={"startup_id": startup_id})

        # 2. Run the LangGraph multi-agent workflow
        result = run_vc_analysis(startup_id=startup.id, collection_name=startup.collection_name)
        committee = result["committee_result"]

        # 3. Persist analysis
        analysis = db.query(Analysis).filter(Analysis.startup_id == startup_id).first()
        if not analysis:
            analysis = Analysis(startup_id=startup_id)
            db.add(analysis)

        analysis.market_analysis = result["market_analysis"]
        analysis.financial_analysis = result["financial_analysis"]
        analysis.product_analysis = result["product_analysis"]
        analysis.competition_analysis = result["competition_analysis"]
        analysis.risk_analysis = result["risk_analysis"]
        analysis.investment_score = float(committee.get("investment_score", 0))
        analysis.score_explanation = committee.get("score_explanation")
        analysis.pros = committee.get("pros", [])
        analysis.cons = committee.get("cons", [])
        analysis.executive_summary = committee.get("executive_summary")
        analysis.final_recommendation = committee.get("final_recommendation")
        analysis.raw_agent_output = committee

        db.commit()
        db.refresh(analysis)

        # 4. Generate downloadable PDF report
        pdf_path = generate_investment_report_pdf(startup.name, analysis)
        analysis.report_pdf_path = pdf_path
        db.commit()
        db.refresh(analysis)

        # 5. Index report sections for the RAG chat feature
        index_report_for_chat(startup.collection_name, analysis)

        startup.status = "analyzed"
        db.commit()

        return analysis

    except Exception as exc:
        startup.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}")


@router.get("/", response_model=list[StartupOut])
def list_startups(
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Startup).filter(Startup.owner_id == current_user.id)
    if search:
        query = query.filter(Startup.name.ilike(f"%{search}%"))
    return query.order_by(Startup.created_at.desc()).all()


@router.get("/{startup_id}", response_model=StartupOut)
def get_startup(startup_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return _get_owned_startup(startup_id, db, current_user)


@router.get("/{startup_id}/analysis", response_model=AnalysisOut)
def get_analysis(startup_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    startup = _get_owned_startup(startup_id, db, current_user)
    analysis = db.query(Analysis).filter(Analysis.startup_id == startup.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found yet")
    return analysis


@router.get("/dashboard/stats", response_model=DashboardStats)
def dashboard_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    base = db.query(Startup).filter(Startup.owner_id == current_user.id)
    total = base.count()
    analyzed = base.filter(Startup.status == "analyzed").count()
    processing = base.filter(Startup.status == "processing").count()

    avg_score = (
        db.query(func.avg(Analysis.investment_score))
        .join(Startup, Startup.id == Analysis.startup_id)
        .filter(Startup.owner_id == current_user.id)
        .scalar()
    )

    return DashboardStats(
        total_startups=total,
        average_score=round(avg_score, 1) if avg_score else 0.0,
        analyzed_count=analyzed,
        processing_count=processing,
    )


def _get_owned_startup(startup_id: int, db: Session, current_user: User) -> Startup:
    startup = db.query(Startup).filter(Startup.id == startup_id).first()
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")
    if startup.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this startup")
    return startup
