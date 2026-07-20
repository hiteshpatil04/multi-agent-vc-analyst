from typing import TypedDict
from langgraph.graph import StateGraph, END

from app.agents.specialist_agents import (
    market_agent,
    financial_agent,
    product_agent,
    competition_agent,
    risk_agent,
)
from app.agents.committee_agent import investment_committee_agent
from app.rag.vector_store import query_collection


class VCAnalysisState(TypedDict, total=False):
    startup_id: int
    collection_name: str
    pitch_context: str
    kb_context: str
    market_analysis: str
    financial_analysis: str
    product_analysis: str
    competition_analysis: str
    risk_analysis: str
    committee_result: dict


def _retrieve_context_node(state: VCAnalysisState) -> VCAnalysisState:
    """RAG retrieval step: pulls relevant chunks from the pitch deck's own
    collection plus the shared VC knowledge base before any agent runs."""
    pitch_chunks = query_collection(
        state["collection_name"],
        query="startup market financials product competitors risks funding",
        n_results=8,
    )
    kb_chunks = query_collection(
        "vc_knowledge_base",
        query="startup investment benchmarks market sizing risk framework",
        n_results=4,
    )
    return {
        "pitch_context": "\n---\n".join(pitch_chunks) or "No pitch deck context retrieved.",
        "kb_context": "\n---\n".join(kb_chunks) or "No benchmark context retrieved.",
    }


def _market_node(state: VCAnalysisState) -> VCAnalysisState:
    return {"market_analysis": market_agent(state["pitch_context"], state["kb_context"])}


def _financial_node(state: VCAnalysisState) -> VCAnalysisState:
    return {"financial_analysis": financial_agent(state["pitch_context"], state["kb_context"])}


def _product_node(state: VCAnalysisState) -> VCAnalysisState:
    return {"product_analysis": product_agent(state["pitch_context"], state["kb_context"])}


def _competition_node(state: VCAnalysisState) -> VCAnalysisState:
    return {"competition_analysis": competition_agent(state["pitch_context"], state["kb_context"])}


def _risk_node(state: VCAnalysisState) -> VCAnalysisState:
    return {"risk_analysis": risk_agent(state["pitch_context"], state["kb_context"])}


def _committee_node(state: VCAnalysisState) -> VCAnalysisState:
    result = investment_committee_agent(
        market=state["market_analysis"],
        financial=state["financial_analysis"],
        product=state["product_analysis"],
        competition=state["competition_analysis"],
        risk=state["risk_analysis"],
    )
    return {"committee_result": result}


def build_vc_analysis_graph():
    """
    Graph shape:

        retrieve_context
              |
      +---+---+---+---+
      |   |   |   |   |
    market fin prod comp risk    (run sequentially in this simple build;
      |   |   |   |   |           swap to parallel fan-out/fan-in for prod)
      +---+---+---+---+
              |
          committee
              |
             END
    """
    graph = StateGraph(VCAnalysisState)

    graph.add_node("retrieve_context", _retrieve_context_node)
    graph.add_node("market_agent", _market_node)
    graph.add_node("financial_agent", _financial_node)
    graph.add_node("product_agent", _product_node)
    graph.add_node("competition_agent", _competition_node)
    graph.add_node("risk_agent", _risk_node)
    graph.add_node("investment_committee", _committee_node)

    graph.set_entry_point("retrieve_context")
    graph.add_edge("retrieve_context", "market_agent")
    graph.add_edge("market_agent", "financial_agent")
    graph.add_edge("financial_agent", "product_agent")
    graph.add_edge("product_agent", "competition_agent")
    graph.add_edge("competition_agent", "risk_agent")
    graph.add_edge("risk_agent", "investment_committee")
    graph.add_edge("investment_committee", END)

    return graph.compile()


vc_analysis_graph = build_vc_analysis_graph()


def run_vc_analysis(startup_id: int, collection_name: str) -> VCAnalysisState:
    initial_state: VCAnalysisState = {
        "startup_id": startup_id,
        "collection_name": collection_name,
    }
    return vc_analysis_graph.invoke(initial_state)
