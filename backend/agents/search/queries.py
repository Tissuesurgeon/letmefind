"""Query Generator — SearchRequest → multi-source web queries."""

from __future__ import annotations

from models import SearchRequest


def generate_queries(req: SearchRequest) -> list[str]:
    dest = req.destination.strip()
    amenity_str = " ".join(req.amenities[:4]) if req.amenities else ""
    budget_str = f"under ${int(req.budget)}" if req.budget else ""

    # OTA-first so the lean 4-query cap still hits listing platforms.
    queries = [
        f"site:booking.com {dest} hotels {amenity_str} {budget_str}".strip(),
        f"site:agoda.com {dest} hotels {budget_str}".strip(),
        f"{dest} hotels {amenity_str} {budget_str}".strip(),
        f"best hotels in {dest} {budget_str}".strip(),
        f"site:tripadvisor.com {dest} hotels {amenity_str}".strip(),
        f"{dest} hotel reviews {amenity_str}".strip(),
        f"Google Hotels {dest} {budget_str} {amenity_str}".strip(),
        f"site:hotels.com {dest} hotels".strip(),
    ]

    # Deduplicate while preserving order; drop empties
    seen: set[str] = set()
    out: list[str] = []
    for q in queries:
        cleaned = " ".join(q.split())
        key = cleaned.lower()
        if not cleaned or key in seen:
            continue
        seen.add(key)
        out.append(cleaned)
    # Keep research lean: 4 focused queries (OTA-first templates above).
    return out[:4]
