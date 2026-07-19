"""Deduplicator — merge hotels that refer to the same property."""

from __future__ import annotations

import re

from models import Hotel


def _norm_key(hotel: Hotel) -> str:
    name = re.sub(r"[^a-z0-9]+", "", hotel.name.lower())
    # Drop common suffixes that cause false splits
    for noise in ("hotel", "resort", "inn", "suites", "spa"):
        name = name.replace(noise, "")
    loc = re.sub(r"[^a-z0-9]+", "", hotel.location.lower())
    return f"{name}:{loc[:24]}"


def dedupe_hotels(hotels: list[Hotel]) -> list[Hotel]:
    by_key: dict[str, Hotel] = {}
    for hotel in hotels:
        key = _norm_key(hotel)
        if not key.startswith(":") and len(key) < 4:
            continue
        existing = by_key.get(key)
        if not existing:
            by_key[key] = hotel
            continue

        merged = existing.model_copy(deep=True)
        sources = {existing.source, hotel.source}
        # Prefer non-empty / richer fields
        if hotel.price is not None and (
            merged.price is None or hotel.price < merged.price
        ):
            merged.price = hotel.price
        if hotel.rating > merged.rating:
            merged.rating = hotel.rating
        if hotel.review_count > merged.review_count:
            merged.review_count = hotel.review_count
        if hotel.booking_url and (
            not merged.booking_url
            or "booking.com" in hotel.booking_url
            and "booking.com" not in merged.booking_url
        ):
            merged.booking_url = hotel.booking_url
        if hotel.image and not merged.image:
            merged.image = hotel.image
        if len(hotel.description) > len(merged.description):
            merged.description = hotel.description
        if hotel.location and len(hotel.location) > len(merged.location):
            merged.location = hotel.location
        merged.amenities = list(
            dict.fromkeys([*merged.amenities, *hotel.amenities])
        )
        if len(sources) > 1:
            merged.source = "merged"
        by_key[key] = merged

    return list(by_key.values())
