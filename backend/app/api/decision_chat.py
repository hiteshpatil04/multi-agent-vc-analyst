from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.decision_chat import DecisionChatMessage
from app.schemas.decision_chat import DecisionChatRequest, DecisionChatMessageOut
from app.chat.decision_service import answer_decision_question

router = APIRouter(prefix="/api/decision-chat", tags=["AI Decision Assistant"])


@router.post("", response_model=DecisionChatMessageOut)
def chat_with_decision_assistant(
    payload: DecisionChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Retrieve history
    history = (
        db.query(DecisionChatMessage)
        .filter(DecisionChatMessage.user_id == current_user.id)
        .order_by(DecisionChatMessage.created_at.asc())
        .all()
    )

    # 2. Add user message
    user_msg = DecisionChatMessage(
        user_id=current_user.id,
        role="user",
        content=payload.message
    )
    db.add(user_msg)
    db.commit()

    # 3. Call LLM service to answer
    answer = answer_decision_question(db, current_user.id, payload.message, history)

    # 4. Add assistant message
    assistant_msg = DecisionChatMessage(
        user_id=current_user.id,
        role="assistant",
        content=answer
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return assistant_msg


@router.get("/history", response_model=list[DecisionChatMessageOut])
def get_decision_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(DecisionChatMessage)
        .filter(DecisionChatMessage.user_id == current_user.id)
        .order_by(DecisionChatMessage.created_at.asc())
        .all()
    )


@router.delete("/history", status_code=status.HTTP_204_NO_CONTENT)
def clear_decision_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(DecisionChatMessage).filter(DecisionChatMessage.user_id == current_user.id).delete()
    db.commit()
    return
