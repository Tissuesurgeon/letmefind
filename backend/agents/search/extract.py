"""Hotel Information Extractor — LLM structured extract from page text."""

from __future__ import annotations

import json
import logging
import re
from typing import Any
from agents.search.amenities import enrich_amenities
from agents.search.images import pick_image
from config import get_settings
from integrations.llm import chat_with_fallback
from integrations.tavily import host_label
from models import Hotel, SearchRequest

logger = logging.getLogger(__name__)

SYSTEM = """You extract hotel listings from web page text for a travel research agent.
Return ONLY valid JSON:
{"hotels":[{"name":"...","price":number|null,"rating":number,"reviewCount":number,"amenities":["..."],"location":"...","bookingUrl":"...","image":"https://...|null","description":"..."}]}

Rules:
- Only include real hotel/property names found in the text (not search UI chrome).
- price is total or nightly USD estimate if mentioned; else null. Numbers only.
- rating: normalize to 0–5 scale (if site uses /10, divide by 2).
- amenities: list EVERY facility clearly mentioned (wifi, pool, parking, breakfast, restaurant, bar, gym, spa, air conditioning, 24-hour front desk, airport shuttle, non-smoking rooms, family rooms, room service, beach, hot tub, sauna, garden, terrace, elevator, laundry, pets allowed, etc.). Prefer Booking.com-style facility names. Max 25.
- bookingUrl: prefer a concrete listing URL from the page; else use the page URL.
- image: MUST be one of the Candidate image URLs (listing CDN) if any fit; else null. Never invent URLs.
- Max 5 hotels per page. Skip apartments/flights/cars.
- If no hotels found, return {"hotels":[]}.
"""


def _heuristic_extract(
    page: dict[str, Any],
    req: SearchRequest,
) -> list[Hotel]:
    """Fallback when no LLM is available — one hotel-ish card from title/snippet."""
    title = page.get("title") or ""
    snippet = page.get("snippet") or ""
    url = page.get("url") or ""
    blob = f"{title} {snippet} {page.get('raw_content', '')[:1500]}"

    name = re.sub(r"\s*[\|\-–].*$", "", title).strip() or title
    if not name or len(name) < 3:
        return []
    lowered_name = name.lower()
    # Skip category / listicle / SERP chrome (not a single property)
    skip_phrases = (
        "search results",
        "best hotels",
        "cheap hotels",
        "google hotels",
        "booking.com:",
        "hotels near",
        "hotels with",
        "hotels in ",
        "10 best",
        "top 10",
        "top hotels",
        "budget hotels",
        "compare hotels",
    )
    if any(p in lowered_name for p in skip_phrases):
        return []
    # Prefer titles that look like a named property
    if "hotel" not in lowered_name and "resort" not in lowered_name and "inn" not in lowered_name:
        if not re.search(r"[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,}", name):
            return []

    price = None
    m = re.search(r"\$\s?(\d{2,5})", blob)
    if m:
        price = float(m.group(1))

    rating = 0.0
    rm = re.search(r"(\d(?:\.\d)?)\s*/\s*5|rated?\s+(\d(?:\.\d)?)", blob, re.I)
    if rm:
        try:
            rating = min(5.0, float(rm.group(1) or rm.group(2)))
        except ValueError:
            rating = 0.0

    amenities = enrich_amenities(blob, existing=[])

    host = host_label(url)
    image = pick_image(page.get("images"))
    return [
        Hotel(
            id=f"web-{abs(hash(url + name)) % 10_000_000}",
            name=name[:120],
            price=price,
            rating=rating,
            location=req.destination,
            image=image,
            bookingUrl=url,
            amenities=amenities,
            reviewCount=0,
            description=(snippet or blob[:280])[:400],
            source=host,
        )
    ]


async def extract_hotels_from_page(
    page: dict[str, Any],
    req: SearchRequest,
) -> list[Hotel]:
    url = page.get("url") or ""
    host = host_label(url)
    page_images = page.get("images") or []

    image_hint = ""
    if page_images:
        image_hint = "Candidate image URLs from the page:\n" + "\n".join(
            f"- {u}" for u in page_images[:6]
        )

    text = (
        f"Destination focus: {req.destination}\n"
        f"Budget: {req.budget}\n"
        f"Amenities wanted: {req.amenities}\n"
        f"Page URL: {url}\n"
        f"Title: {page.get('title')}\n"
        f"{image_hint}\n\n"
        f"{page.get('raw_content', '')[:4000]}"
    )
    settings = get_settings()
    result = await chat_with_fallback(
        system=SYSTEM,
        user=text,
        json_mode=True,
        temperature=0.1,
        max_tokens=700,
        provider=settings.extract_llm_provider,
    )
    if result is None:
        return _heuristic_extract(page, req)

    raw, provider = result
    try:
        data = json.loads(raw)
        logger.debug("Extract used provider=%s for %s", provider, url)
    except Exception as exc:  # noqa: BLE001
        logger.warning("LLM extract parse failed for %s: %s", url, exc)
        return _heuristic_extract(page, req)

    hotels: list[Hotel] = []
    for idx, item in enumerate(data.get("hotels") or []):
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "").strip()
        if not name:
            continue
        price = item.get("price")
        try:
            price_f = float(price) if price is not None else None
        except (TypeError, ValueError):
            price_f = None
        try:
            rating = float(item.get("rating") or 0)
            if rating > 5:
                rating = rating / 2.0
            rating = min(5.0, max(0.0, rating))
        except (TypeError, ValueError):
            rating = 0.0
        try:
            reviews = int(item.get("reviewCount") or item.get("reviews") or 0)
        except (TypeError, ValueError):
            reviews = 0
        raw_amenities = [
            str(a)
            for a in (item.get("amenities") or [])
            if str(a).strip()
        ]
        booking = str(item.get("bookingUrl") or item.get("booking_url") or url)
        location = str(item.get("location") or req.destination)
        desc = str(item.get("description") or "")[:400]
        # Merge LLM amenities with facilities detected in page/description text.
        amenities = enrich_amenities(
            page.get("raw_content", "")[:4000],
            desc,
            name,
            existing=raw_amenities,
        )
        # Only accept listing-platform URLs; prefer candidates from this page.
        llm_image = str(item.get("image") or item.get("imageUrl") or item.get("photo") or "")
        if llm_image and llm_image not in page_images and not any(
            llm_image.split("?")[0] in str(p) for p in page_images
        ):
            # Allow if it still passes OTA allowlist (CDN absolute URL in page text)
            pass
        image = pick_image(
            llm_image,
            page_images[idx] if idx < len(page_images) else None,
            page_images,
        )
        hotels.append(
            Hotel(
                id=f"web-{abs(hash(booking + name)) % 10_000_000}-{idx}",
                name=name[:120],
                price=price_f,
                rating=rating,
                location=location[:160],
                image=image,
                bookingUrl=booking,
                amenities=amenities,
                reviewCount=max(0, reviews),
                description=desc,
                source=host_label(booking) if booking else host,
            )
        )
    return hotels


async def extract_all(
    pages: list[dict[str, Any]],
    req: SearchRequest,
) -> list[Hotel]:
    import asyncio

    if not pages:
        return []

    # Cloud extract (Qwen) can take higher concurrency; keep modest for rate limits.
    settings = get_settings()
    extract_provider = (settings.extract_llm_provider or "qwen").lower().strip()
    concurrency = 4 if extract_provider == "qwen" and settings.qwen_configured else 2
    sem = asyncio.Semaphore(concurrency)

    async def _one(page: dict[str, Any]) -> list[Hotel]:
        async with sem:
            return await extract_hotels_from_page(page, req)

    results = await asyncio.gather(
        *[_one(p) for p in pages],
        return_exceptions=True,
    )
    hotels: list[Hotel] = []
    for r in results:
        if isinstance(r, Exception):
            logger.warning("Page extract error: %s", r)
            continue
        hotels.extend(r)
    return hotels
