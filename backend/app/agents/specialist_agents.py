from langchain_core.messages import SystemMessage, HumanMessage
from app.core.llm import get_llm
from app.prompts.agent_prompts import (
    MARKET_AGENT_PROMPT,
    FINANCIAL_AGENT_PROMPT,
    PRODUCT_AGENT_PROMPT,
    COMPETITION_AGENT_PROMPT,
    RISK_AGENT_PROMPT,
)


def _run_agent(system_prompt: str, pitch_context: str, kb_context: str) -> str:
    llm = get_llm(temperature=0.2)
    user_content = (
        f"PITCH DECK CONTEXT:\n{pitch_context}\n\n"
        f"BENCHMARK / MARKET KNOWLEDGE CONTEXT:\n{kb_context}\n\n"
        "Provide your analysis now."
    )
    response = llm.invoke(
        [SystemMessage(content=system_prompt), HumanMessage(content=user_content)]
    )
    return response.content.strip()


def market_agent(pitch_context: str, kb_context: str) -> str:
    return _run_agent(MARKET_AGENT_PROMPT, pitch_context, kb_context)


def financial_agent(pitch_context: str, kb_context: str) -> str:
    return _run_agent(FINANCIAL_AGENT_PROMPT, pitch_context, kb_context)


def product_agent(pitch_context: str, kb_context: str) -> str:
    return _run_agent(PRODUCT_AGENT_PROMPT, pitch_context, kb_context)


def competition_agent(pitch_context: str, kb_context: str) -> str:
    return _run_agent(COMPETITION_AGENT_PROMPT, pitch_context, kb_context)


def risk_agent(pitch_context: str, kb_context: str) -> str:
    return _run_agent(RISK_AGENT_PROMPT, pitch_context, kb_context)
