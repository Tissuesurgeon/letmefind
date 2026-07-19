"""Web Search — run generated queries via Tavily, collect unique URLs."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from integrations import tavily as tavily_client

logger = logging.getLogger(__name__)


async def discover_pages(
    queries: list[str],
    *,
    max_urls: int = 12,
) -> list[dict[str, Any]]:
    """Return unique {title, url, content} hits, preferred domains first."""
    if not queries:
        return []

    batches = await asyncio.gather(
        *[tavily_client.search(q, max_results=4) for q in queries],
        return_exceptions=True,
    )

    by_url: dict[str, dict[str, Any]] = {}
    for batch in batches:
        if isinstance(batch, Exception):
            logger.warning("Search batch error: %s", batch)
            continue
        for hit in batch:
            url = hit["url"]
            if url not in by_url:
                by_url[url] = hit

    hits = list(by_url.values())
    hits.sort(
        key=lambda h: (
            0 if tavily_client.is_preferred_hotel_url(h["url"]) else 1,
            h["url"],
        )
    )
    selected = hits[:max_urls]
    logger.info(
        "Web search: %d queries → %d unique URLs → %d selected",
        len(queries),
        len(hits),
        len(selected),
    )
    return selected
