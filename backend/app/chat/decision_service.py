from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from app.core.llm import get_llm
from app.prompts.decision_prompts import DECISION_SYSTEM_PROMPT
from sqlalchemy.orm import Session
from app.models.startup import Startup


def answer_decision_question(db: Session, user_id: int, question: str, history: list) -> str:
    # 1. Fetch all analyzed startups for this user
    startups = db.query(Startup).filter(
        Startup.owner_id == user_id,
        Startup.status == "analyzed"
    ).all()

    if not startups:
        return (
            "You haven't successfully analyzed any startups yet. "
            "Please upload and analyze some pitch decks first so I can compare them and assist with your investment decisions."
        )

    # 2. Build context
    context_list = []
    for s in startups:
        analysis = s.analysis
        if not analysis:
            continue
        
        info = (
            f"Startup: {s.name}\n"
            f"File: {s.original_filename}\n"
            f"Investment Score: {analysis.investment_score}/100\n"
            f"Final Recommendation: {analysis.final_recommendation}\n"
            f"Executive Summary: {analysis.executive_summary}\n"
            f"Pros:\n" + "\n".join([f"  - {p}" for p in (analysis.pros or [])]) + "\n"
            f"Cons:\n" + "\n".join([f"  - {c}" for c in (analysis.cons or [])]) + "\n"
            f"Score Explanation: {analysis.score_explanation}\n"
            f"Market Analysis Summary: {analysis.market_analysis[:600]}...\n"
            f"Financial Analysis Summary: {analysis.financial_analysis[:600]}...\n"
            f"Product Analysis Summary: {analysis.product_analysis[:600]}...\n"
            f"Competition Analysis Summary: {analysis.competition_analysis[:600]}...\n"
            f"Risk Analysis Summary: {analysis.risk_analysis[:600]}...\n"
        )
        context_list.append(info)

    context = "\n=========================================\n".join(context_list)

    # 3. Build chat messages including history
    messages = [SystemMessage(content=DECISION_SYSTEM_PROMPT)]
    
    # Add history (last 10 messages for token efficiency)
    for msg in history[-10:]:
        if msg.role == "user":
            messages.append(HumanMessage(content=msg.content))
        else:
            messages.append(AIMessage(content=msg.content))
            
    # Add current question with context
    current_content = (
        f"Here are the analyzed startups in your portfolio:\n\n"
        f"{context}\n\n"
        f"INVESTOR QUESTION: {question}\n\n"
        f"Provide your analytical decision-support answer now:"
    )
    messages.append(HumanMessage(content=current_content))

    llm = get_llm(temperature=0.2)
    response = llm.invoke(messages)
    return response.content.strip()
