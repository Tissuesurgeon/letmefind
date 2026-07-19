"""Ranking Agent — score hotels + generate explanations."""

from __future__ import annotations

import asyncio
import json
import logging
from typing import Any

from integrations.llm import chat_with_fallback
from models import Hotel, RankedHotel, SearchRequest

logger = logging.getLogger(__name__)


def _amenity_overlap(hotel: Hotel, wanted: list[str]) -> float:
    if not wanted:
        return 0.5
    hset = {a.lower() for a in hotel.amenities}
    desc = (hotel.description + " " + hotel.name).lower()
    hits = 0
    for a in wanted:
        a = a.lower()
        if a in hset or a in desc:
            hits += 1
    return hits / len(wanted)


def _budget_score(hotel: Hotel, budget: float | None) -> float:
    if budget is None or hotel.price is None:
        return 0.55
    if hotel.price <= budget:
        # Prefer closer to budget without overshooting (value)
        ratio = hotel.price / budget
        return 0.7 + 0.3 * (1.0 - abs(0.75 - ratio))
    # Over budget — soft penalty
    over = hotel.price / budget
    return max(0.05, 1.2 - over)


def _location_score(hotel: Hotel, req: SearchRequest) -> float:
    blob = f"{hotel.location} {hotel.name} {hotel.description}".lower()
    dest = req.destination.lower()
    score = 0.4
    if dest and dest.split()[0] in blob:
        score += 0.35
    for pref in req.preferences + req.amenities:
        if pref.lower() in ("beach", "downtown", "center", "airport") and pref.lower() in blob:
            score += 0.15
    return min(1.0, score)


def _value_score(hotel: Hotel) -> float:
    if hotel.price is None or hotel.price <= 0 or hotel.rating <= 0:
        return 0.45
    # Higher rating per dollar is better (normalize roughly)
    return min(1.0, (hotel.rating / 5.0) * (200.0 / max(hotel.price, 50.0)) * 0.8 + 0.2)


def _score_parts(hotel: Hotel, req: SearchRequest) -> dict[str, float]:
    return {
        "budget": _budget_score(hotel, req.budget),
        "rating": min(1.0, hotel.rating / 5.0) if hotel.rating else 0.35,
        "amenities": _amenity_overlap(hotel, req.amenities),
        "value": _value_score(hotel),
        "location": _location_score(hotel, req),
    }


def score_hotel(hotel: Hotel, req: SearchRequest) -> float:
    weights = {
        "budget": 0.28,
        "rating": 0.22,
        "amenities": 0.22,
        "value": 0.15,
        "location": 0.13,
    }
    parts = _score_parts(hotel, req)
    return sum(parts[k] * weights[k] for k in weights)


_REASON_LABELS = {
    "budget": "Budget fit",
    "rating": "Guest rating fit",
    "amenities": "Amenity fit",
    "value": "Value fit",
    "location": "Location fit",
}


def _match_reasons(hotel: Hotel, req: SearchRequest) -> list[str]:
    """Voya-style dimension fit bullets for the recommendation card."""
    parts = _score_parts(hotel, req)
    ranked = sorted(parts.items(), key=lambda x: x[1], reverse=True)
    reasons: list[str] = []
    for key, score in ranked[:4]:
        pct = int(round(max(0.0, min(1.0, score)) * 100))
        reasons.append(f"{_REASON_LABELS[key]} {pct}%")
    matched = [
        a
        for a in req.amenities
        if a.lower() in {x.lower() for x in hotel.amenities}
        or a.lower() in hotel.description.lower()
    ]
    if matched and len(reasons) < 5:
        reasons.append("Includes " + ", ".join(matched[:3]))
    return reasons[:5]


def _heuristic_assistant_message(
    hotels: list[RankedHotel], req: SearchRequest
) -> str:
    if not hotels:
        return (
            "Nothing exact came up for that request. Try a broader destination "
            "or fewer constraints."
        )
    top = hotels[0]
    dest = req.destination or "your destination"
    budget_bit = (
        f" within about ${int(req.budget)}" if req.budget is not None else ""
    )
    amenity_bit = ""
    if req.amenities:
        amenity_bit = " with " + ", ".join(req.amenities[:3])
    return (
        f"I looked across live listings for {dest}{budget_bit}{amenity_bit}. "
        f"Here are {len(hotels)} stays that fit — each card shows match score "
        f"and why I’d recommend it. My strongest pick is {top.name}."
    )


async def _llm_assistant_message(
    hotels: list[RankedHotel], req: SearchRequest
) -> str | None:
    if not hotels:
        return None
    payload = {
        "query": req.model_dump(by_alias=True),
        "hotels": [
            {
                "name": h.name,
                "confidence": h.confidence,
                "price": h.price,
                "location": h.location,
            }
            for h in hotels[:5]
        ],
    }
    result = await chat_with_fallback(
        system=(
            "You are LetMeFind, a concise hotel research concierge. "
            "Write 2–3 short sentences for a chat bubble ABOVE recommendation cards. "
            "Do NOT list hotel names with prices (cards show those). "
            "Mention destination and what you optimized for. "
            "Return plain text only, no JSON."
        ),
        user=json.dumps(payload),
        json_mode=False,
        temperature=0.4,
        max_tokens=220,
    )
    if result is None:
        return None
    raw, provider = result
    text = (raw or "").strip().strip('"')
    if not text or len(text) < 20:
        return None
    logger.info("Concierge narrative used provider=%s", provider)
    return text


def _heuristic_explanation(hotel: Hotel, req: SearchRequest, confidence: int) -> str:
    bits: list[str] = []
    if req.budget is not None and hotel.price is not None:
        if hotel.price <= req.budget:
            bits.append("matches your budget")
        else:
            bits.append("is slightly above budget but competitive")
    matched = [
        a
        for a in req.amenities
        if a.lower() in {x.lower() for x in hotel.amenities}
        or a.lower() in hotel.description.lower()
    ]
    if matched:
        bits.append("includes " + " and ".join(matched[:3]))
    if hotel.rating >= 4.5:
        bits.append("has exceptional guest ratings")
    elif hotel.rating >= 4.0:
        bits.append("has strong guest ratings")
    if req.destination.lower() in hotel.location.lower():
        bits.append(f"is located in {hotel.location}")
    if not bits:
        bits.append("aligns with your search criteria based on available data")
    return f"This hotel {', '.join(bits)}. Confidence {confidence}%."


async def _llm_explanations(
    hotels: list[tuple[Hotel, int]], req: SearchRequest
) -> dict[str, str]:
    if not hotels:
        return {}
    payload: list[dict[str, Any]] = [
        {
            "id": h.id,
            "name": h.name,
            "price": h.price,
            "rating": h.rating,
            "amenities": h.amenities,
            "location": h.location,
            "confidence": conf,
        }
        for h, conf in hotels
    ]
    result = await chat_with_fallback(
        system=(
            "Write short recommendation explanations for hotels. "
            'Return JSON: {"explanations":[{"id":"...","text":"..."}]} '
            "Each text is 1–2 sentences, concrete, no fluff."
        ),
        user=json.dumps(
            {"query": req.model_dump(by_alias=True), "hotels": payload}
        ),
        json_mode=True,
        temperature=0.3,
        max_tokens=768,
    )
    if result is None:
        return {}
    raw, provider = result
    try:
        data = json.loads(raw)
        out: dict[str, str] = {}
        for item in data.get("explanations") or []:
            if item.get("id") and item.get("text"):
                out[str(item["id"])] = str(item["text"])
        logger.info("Ranking explanations used provider=%s", provider)
        return out
    except Exception as exc:  # noqa: BLE001
        logger.warning("Ranking explanation LLM failed: %s", exc)
        return {}


async def rank(
    hotels: list[Hotel], req: SearchRequest
) -> tuple[list[RankedHotel], str]:
    """Return ranked hotels plus a turn-level concierge narrative."""
    if not hotels:
        return [], _heuristic_assistant_message([], req)

    scored = sorted(
        ((h, score_hotel(h, req)) for h in hotels),
        key=lambda x: x[1],
        reverse=True,
    )[:5]

    confidences: list[tuple[Hotel, int]] = []
    for hotel, raw in scored:
        confidence = int(round(max(0.0, min(1.0, raw)) * 100))
        # Soft floor so demo results don't look broken
        confidence = max(55, confidence) if hotel.rating or hotel.price else max(40, confidence)
        confidences.append((hotel, confidence))

    # Build provisional ranked list (heuristics) so narrative can run in parallel.
    provisional: list[RankedHotel] = []
    for idx, (hotel, confidence) in enumerate(confidences):
        explanation = _heuristic_explanation(hotel, req, confidence)
        reasons = _match_reasons(hotel, req)
        provisional.append(
            RankedHotel(
                **hotel.model_dump(by_alias=True),
                confidence=confidence,
                explanation=explanation,
                isTopMatch=idx == 0,
                matchReasons=reasons[:5],
            )
        )

    # LLM-explain top 3 only; narrative + explanations in parallel.
    expl_result, narr_result = await asyncio.gather(
        _llm_explanations(confidences[:3], req),
        _llm_assistant_message(provisional, req),
        return_exceptions=True,
    )
    explanations: dict[str, str] = (
        expl_result if isinstance(expl_result, dict) else {}
    )
    narrative: str | None = (
        narr_result if isinstance(narr_result, str) else None
    )
    if isinstance(expl_result, Exception):
        logger.warning("Ranking explanations failed: %s", expl_result)
    if isinstance(narr_result, Exception):
        logger.warning("Concierge narrative failed: %s", narr_result)

    ranked: list[RankedHotel] = []
    for idx, (hotel, confidence) in enumerate(confidences):
        explanation = explanations.get(hotel.id) or provisional[idx].explanation
        reasons = list(provisional[idx].match_reasons)
        if explanation and explanation not in reasons and len(reasons) < 5:
            short = explanation.split(".")[0].strip()
            if short and len(short) < 120:
                reasons = reasons + [short]
        ranked.append(
            RankedHotel(
                **hotel.model_dump(by_alias=True),
                confidence=confidence,
                explanation=explanation,
                isTopMatch=idx == 0,
                matchReasons=reasons[:5],
            )
        )

    if not narrative:
        narrative = _heuristic_assistant_message(ranked, req)
    return ranked, narrative
