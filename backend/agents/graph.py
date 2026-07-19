"""LangGraph linear flow: Planner → Search → Ranking."""

from __future__ import annotations

from typing import Any, TypedDict

from langgraph.graph import END, START, StateGraph

from agents.planner import PlannerError, plan
from agents.ranking import rank
from agents.search import search
from models import Hotel, RankedHotel, SearchRequest


class GraphState(TypedDict, total=False):
    text: str
    query: SearchRequest
    hotels: list[Hotel]
    recommendations: list[RankedHotel]
    assistant_message: str
    error: str


async def planner_node(state: GraphState) -> dict[str, Any]:
    try:
        query = await plan(state["text"])
        return {"query": query, "error": ""}
    except PlannerError as exc:
        return {"error": exc.message}


async def search_node(state: GraphState) -> dict[str, Any]:
    if state.get("error"):
        return {}
    query = state["query"]
    hotels = await search(query)
    return {"hotels": hotels}


async def ranking_node(state: GraphState) -> dict[str, Any]:
    if state.get("error"):
        return {"recommendations": [], "assistant_message": ""}
    recommendations, assistant_message = await rank(
        state.get("hotels") or [], state["query"]
    )
    return {
        "recommendations": recommendations,
        "assistant_message": assistant_message,
    }


def build_graph():
    graph = StateGraph(GraphState)
    graph.add_node("planner", planner_node)
    graph.add_node("search", search_node)
    graph.add_node("ranking", ranking_node)
    graph.add_edge(START, "planner")
    graph.add_edge("planner", "search")
    graph.add_edge("search", "ranking")
    graph.add_edge("ranking", END)
    return graph.compile()


_app = None


def get_graph():
    global _app
    if _app is None:
        _app = build_graph()
    return _app


async def run_search(
    text: str,
) -> tuple[SearchRequest | None, list[RankedHotel], str, str | None]:
    result = await get_graph().ainvoke({"text": text})
    err = result.get("error") or None
    if err:
        return None, [], "", err
    return (
        result.get("query"),
        result.get("recommendations") or [],
        result.get("assistant_message") or "",
        None,
    )
