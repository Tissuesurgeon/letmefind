"""Search Agent — autonomous multi-source web research pipeline."""

from agents.search.pipeline import run_research
from models import Hotel, SearchRequest


async def search(req: SearchRequest) -> list[Hotel]:
    """Public entry used by LangGraph. Empty list if research finds nothing."""
    return await run_research(req)


__all__ = ["search", "run_research"]
