from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.startup import Startup, ChatMessage
from app.schemas.startup import ChatRequest, ChatMessageOut
from app.chat.chat_service import answer_chat_question

router = APIRouter(prefix="/api/chat", tags=["AI Chat"])


@router.post("/{startup_id}", response_model=ChatMessageOut)
def chat_with_report(
    startup_id: int,
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = db.query(Startup).filter(Startup.id == startup_id).first()
    if not startup or startup.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Startup not found")
    if startup.status != "analyzed":
        raise HTTPException(status_code=400, detail="Startup must be analyzed before chatting")

    user_msg = ChatMessage(startup_id=startup_id, role="user", content=payload.message)
    db.add(user_msg)
    db.commit()

    answer = answer_chat_question(startup.collection_name, payload.message)

    assistant_msg = ChatMessage(startup_id=startup_id, role="assistant", content=answer)
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return assistant_msg


@router.get("/{startup_id}/history", response_model=list[ChatMessageOut])
def chat_history(startup_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    startup = db.query(Startup).filter(Startup.id == startup_id).first()
    if not startup or startup.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Startup not found")

    return (
        db.query(ChatMessage)
        .filter(ChatMessage.startup_id == startup_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
