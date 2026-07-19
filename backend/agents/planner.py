"""Planner Agent — natural language → SearchRequest."""

from __future__ import annotations

import json
import logging
import re
from datetime import date, timedelta

from integrations.llm import chat_with_fallback
from models import SearchRequest

logger = logging.getLogger(__name__)

SYSTEM = """You are the Planner Agent for LetMeFind, an AI hotel search product.
Extract structured hotel search parameters from the user's natural language request.
Return ONLY valid JSON with keys:
- destination (string, required)
- budget (number or null) — total stay budget in USD if mentioned
- checkIn (YYYY-MM-DD or null)
- checkOut (YYYY-MM-DD or null)
- amenities (string array, lowercase tokens like wifi, pool, breakfast, gym, spa, beach, parking)
- preferences (string array for other preferences)

Rules:
- If dates are relative (e.g. "next weekend", "5 nights"), compute concrete dates from today.
- If nights given without dates, use check-in 30 days from today and check-out = check-in + nights.
- Never invent a destination. If missing, set destination to "".
- Budget is total trip budget unless clearly per-night.
"""


class PlannerError(Exception):
    def __init__(self, message: str) -> None:
        self.message = message
        super().__init__(message)


def _heuristic_parse(text: str) -> SearchRequest:
    """Offline fallback when no LLM is available."""
    destination = ""
    dest_match = re.search(
        r"\bin\s+([A-Z][A-Za-z]*(?:\s+[A-Z][A-Za-z]*)?)",
        text,
    )
    if dest_match:
        destination = dest_match.group(1).strip()
    else:
        dest_match = re.search(
            r"(?:hotel|stay|find).+?\bin\s+([A-Za-z][A-Za-z\s]{1,40}?)(?:\s+for|\s+under|\s+with|$)",
            text,
            re.I,
        )
        if dest_match:
            destination = dest_match.group(1).strip().rstrip(".,")

    budget = None
    budget_match = re.search(r"\$\s?(\d{2,6})", text)
    if budget_match:
        budget = float(budget_match.group(1))

    nights = 5
    nights_match = re.search(r"(\d+)\s*nights?", text, re.I)
    if nights_match:
        nights = int(nights_match.group(1))

    check_in = (date.today() + timedelta(days=30)).isoformat()
    check_out = (date.today() + timedelta(days=30 + nights)).isoformat()

    amenity_map = {
        "wifi": ["wifi", "wi-fi", "internet"],
        "pool": ["pool", "swimming"],
        "breakfast": ["breakfast"],
        "gym": ["gym", "fitness"],
        "spa": ["spa"],
        "beach": ["beach"],
        "parking": ["parking"],
    }
    lowered = text.lower()
    amenities = [
        name for name, keys in amenity_map.items() if any(k in lowered for k in keys)
    ]

    return SearchRequest(
        destination=destination,
        budget=budget,
        checkIn=check_in,
        checkOut=check_out,
        amenities=amenities,
        preferences=[],
    )


async def plan(text: str) -> SearchRequest:
    today = date.today().isoformat()
    result = await chat_with_fallback(
        system=SYSTEM,
        user=f"Today is {today}.\n\nUser request:\n{text}",
        json_mode=True,
        temperature=0.1,
        max_tokens=512,
    )

    if result is None:
        logger.warning("No LLM available — using heuristic planner")
        req = _heuristic_parse(text)
    else:
        raw, provider = result
        try:
            data = json.loads(raw)
            req = SearchRequest(
                destination=str(data.get("destination") or "").strip(),
                budget=data.get("budget"),
                checkIn=data.get("checkIn") or data.get("check_in"),
                checkOut=data.get("checkOut") or data.get("check_out"),
                amenities=[str(a).lower() for a in (data.get("amenities") or [])],
                preferences=[str(p) for p in (data.get("preferences") or [])],
            )
            logger.info("Planner used provider=%s", provider)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Planner LLM parse failed (%s) — heuristic fallback", exc)
            req = _heuristic_parse(text)

    if not req.destination:
        raise PlannerError(
            "Please include a destination city or region "
            '(e.g. "Find me a hotel in Dubai under $600").'
        )
    return req
