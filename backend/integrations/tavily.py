"""Thin Tavily client — Search + Extract for the research pipeline."""

from __future__ import annotations

import logging
from typing import Any
from urllib.parse import urlparse

import httpx

from agents.search.images import filter_listing_images
from config import get_settings

logger = logging.getLogger(__name__)

SEARCH_URL = "https://api.tavily.com/search"
EXTRACT_URL = "https://api.tavily.com/extract"

PREFERRED_HOST_HINTS = (
    "booking.com",
    "agoda.com",
    "tripadvisor.",
    "hotels.com",
    "expedia.",
    "google.com/travel/hotels",
    "kayak.",
    "hilton.",
    "marriott.",
    "hyatt.",
    "ihg.",
)


def host_label(url: str) -> str:
    try:
        host = urlparse(url).netloc.lower().removeprefix("www.")
        return host or "web"
    except Exception:  # noqa: BLE001
        return "web"


def is_preferred_hotel_url(url: str) -> bool:
    lowered = url.lower()
    return any(h in lowered for h in PREFERRED_HOST_HINTS)


async def search(query: str, *, max_results: int = 5) -> list[dict[str, Any]]:
    """Run one Tavily search query. Returns list of {title, url, content}."""
    settings = get_settings()
    if not settings.tavily_api_key:
        logger.warning("TAVILY_API_KEY unset — web search skipped")
        return []

    payload = {
        "api_key": settings.tavily_api_key,
        "query": query,
        "search_depth": "basic",
        "include_answer": False,
        "include_images": True,
        "max_results": max_results,
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(SEARCH_URL, json=payload)
            resp.raise_for_status()
            data = resp.json()
    except Exception as exc:  # noqa: BLE001
        logger.warning("Tavily search failed for %r: %s", query[:80], exc)
        return []

    query_images = [
        img for img in (data.get("images") or []) if isinstance(img, str) and img
    ]

    results: list[dict[str, Any]] = []
    for idx, item in enumerate(data.get("results") or []):
        url = (item.get("url") or "").strip()
        if not url:
            continue
        item_images: list[str] = []
        for key in ("image", "thumbnail", "img"):
            val = item.get(key)
            if isinstance(val, str) and val.strip():
                item_images.append(val.strip())
        raw_imgs = item.get("images")
        if isinstance(raw_imgs, list):
            item_images.extend(str(x) for x in raw_imgs if x)
        # Share query-level images across hits as soft fallbacks
        if query_images:
            item_images.append(query_images[idx % len(query_images)])
        results.append(
            {
                "title": (item.get("title") or "").strip(),
                "url": url,
                "content": (item.get("content") or "").strip(),
                "images": filter_listing_images(item_images, base=url),
            }
        )
    return results


async def extract_urls(urls: list[str]) -> list[dict[str, Any]]:
    """Fetch page text via Tavily Extract. Returns {url, raw_content, images}."""
    settings = get_settings()
    if not settings.tavily_api_key or not urls:
        return []

    payload = {
        "api_key": settings.tavily_api_key,
        "urls": urls,
        "include_images": True,
    }
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(EXTRACT_URL, json=payload)
            resp.raise_for_status()
            data = resp.json()
    except Exception as exc:  # noqa: BLE001
        logger.warning("Tavily extract failed: %s", exc)
        return []

    out: list[dict[str, Any]] = []
    for item in data.get("results") or []:
        url = (item.get("url") or "").strip()
        text = (item.get("raw_content") or item.get("content") or "").strip()
        images: list[str] = []
        for key in ("images", "image"):
            val = item.get(key)
            if isinstance(val, str) and val.strip():
                images.append(val.strip())
            elif isinstance(val, list):
                images.extend(str(x) for x in val if x)
        if url and text:
            out.append(
                {
                    "url": url,
                    "raw_content": text[:12000],
                    "images": filter_listing_images(images, base=url),
                }
            )
    # Failed URLs are listed separately; ignore quietly
    return out
