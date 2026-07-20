from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import os

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.startup import Startup, Analysis

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/{startup_id}/download")
def download_report(startup_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    startup = db.query(Startup).filter(Startup.id == startup_id).first()
    if not startup or startup.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Startup not found")

    analysis = db.query(Analysis).filter(Analysis.startup_id == startup_id).first()
    if not analysis or not analysis.report_pdf_path or not os.path.exists(analysis.report_pdf_path):
        raise HTTPException(status_code=404, detail="Report not generated yet")

    filename = f"{startup.name.replace(' ', '_')}_Investment_Report.pdf"
    return FileResponse(analysis.report_pdf_path, media_type="application/pdf", filename=filename)
