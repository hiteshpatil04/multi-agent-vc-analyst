from langchain_core.messages import SystemMessage, HumanMessage
from app.core.llm import get_llm
from app.prompts.agent_prompts import CHAT_SYSTEM_PROMPT
from app.rag.vector_store import query_collection, index_chunks
from app.models.startup import Analysis


def index_report_for_chat(collection_name: str, analysis: Analysis):
    """Embed the generated report sections so the chatbot can retrieve over
    the analysis itself, not just the raw pitch deck."""
    sections = [
        f"Executive Summary: {analysis.executive_summary}",
        f"Market Analysis: {analysis.market_analysis}",
        f"Financial Analysis: {analysis.financial_analysis}",
        f"Product Analysis: {analysis.product_analysis}",
        f"Competition Analysis: {analysis.competition_analysis}",
        f"Risk Analysis: {analysis.risk_analysis}",
        f"Score Explanation ({analysis.investment_score}/100): {analysis.score_explanation}",
        f"Pros: {'; '.join(analysis.pros or [])}",
        f"Cons: {'; '.join(analysis.cons or [])}",
        f"Final Recommendation: {analysis.final_recommendation}",
    ]
    index_chunks(f"{collection_name}_report", sections, metadata={"source": "generated_report"})


def answer_chat_question(collection_name: str, question: str) -> str:
    pitch_chunks = query_collection(collection_name, question, n_results=4)
    report_chunks = query_collection(f"{collection_name}_report", question, n_results=4)
    kb_chunks = query_collection("vc_knowledge_base", question, n_results=2)

    context = (
        "PITCH DECK EXCERPTS:\n" + "\n---\n".join(pitch_chunks) + "\n\n"
        "GENERATED REPORT EXCERPTS:\n" + "\n---\n".join(report_chunks) + "\n\n"
        "BENCHMARK KNOWLEDGE:\n" + "\n---\n".join(kb_chunks)
    )

    llm = get_llm(temperature=0.2)
    response = llm.invoke(
        [
            SystemMessage(content=CHAT_SYSTEM_PROMPT),
            HumanMessage(content=f"CONTEXT:\n{context}\n\nQUESTION: {question}"),
        ]
    )
    return response.content.strip()
