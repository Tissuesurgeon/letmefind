"""Search Agent orchestrator — research pipeline, no demo inventory."""

from __future__ import annotations

import logging

from agents.search.dedupe import dedupe_hotels
from agents.search.extract import extract_all
from agents.search.fetch import fetch_pages
from agents.search.queries import generate_queries
from agents.search.web_search import discover_pages
from models import Hotel, SearchRequest

logger = logging.getLogger(__name__)


async def run_research(req: SearchRequest) -> list[Hotel]:
    """
    Query gen → web search → page fetch → LLM extract → dedupe → normalize.
    Returns [] when nothing usable is found (no synthetic hotels).
    """
    queries = generate_queries(req)
    logger.info("Generated %d search queries for %s", len(queries), req.destination)

    # Prefer OTA hosts (discover_pages sorts preferred first), cap pages hard.
    hits = await discover_pages(queries, max_urls=6)
    if not hits:
        logger.warning("No web search hits for %s", req.destination)
        return []

    pages = await fetch_pages(hits)
    if not pages:
        logger.warning("No page content fetched for %s", req.destination)
        return []

    hotels = await extract_all(pages, req)
    merged = dedupe_hotels(hotels)

    # Light quality filter: require a name; prefer items with price or rating
    usable = [h for h in merged if h.name]
    usable.sort(
        key=lambda h: (
            1 if h.price is not None else 0,
            h.rating,
            h.review_count,
        ),
        reverse=True,
    )
    capped = usable[:20]
    logger.info(
        "Research complete for %s: %d hotels after dedupe (capped %d)",
        req.destination,
        len(usable),
        len(capped),
    )
    return capped
