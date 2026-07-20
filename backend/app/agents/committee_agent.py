import json
import re
from langchain_core.messages import SystemMessage, HumanMessage
from app.core.llm import get_llm
from app.prompts.agent_prompts import INVESTMENT_COMMITTEE_PROMPT


def _extract_json(text: str) -> dict:
    """Best-effort JSON extraction in case the model wraps output in prose/fences."""
    text = text.strip()
    text = re.sub(r"^```(json)?", "", text).strip()
    text = re.sub(r"```$", "", text).strip()
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        text = match.group(0)
    return json.loads(text)


def investment_committee_agent(
    market: str, financial: str, product: str, competition: str, risk: str
) -> dict:
    llm = get_llm(temperature=0.1)
    combined = (
        f"MARKET ANALYSIS:\n{market}\n\n"
        f"FINANCIAL ANALYSIS:\n{financial}\n\n"
        f"PRODUCT ANALYSIS:\n{product}\n\n"
        f"COMPETITION ANALYSIS:\n{competition}\n\n"
        f"RISK ANALYSIS:\n{risk}\n"
    )
    response = llm.invoke(
        [
            SystemMessage(content=INVESTMENT_COMMITTEE_PROMPT),
            HumanMessage(content=combined),
        ]
    )
    try:
        data = _extract_json(response.content)
    except (json.JSONDecodeError, AttributeError):
        # Fallback so the pipeline never hard-fails the request
        data = {
            "investment_score": 50.0,
            "score_explanation": (
                "The committee agent's structured output could not be parsed. "
                "Raw model output has been preserved for manual review."
            ),
            "pros": ["Unable to auto-extract structured pros."],
            "cons": ["Unable to auto-extract structured cons."],
            "executive_summary": response.content[:500],
            "final_recommendation": "Hold / Watchlist - manual review required",
        }
    return data
