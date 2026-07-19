"""Canonical search hash helpers."""

from __future__ import annotations

import json

from eth_hash.auto import keccak

from models import RankedHotel, SearchRequest


def compute_search_hash(address: str, query: SearchRequest, hotel: RankedHotel) -> str:
    canonical = {
        "address": address.lower(),
        "destination": query.destination,
        "budget": query.budget,
        "checkIn": query.check_in,
        "checkOut": query.check_out,
        "amenities": sorted(a.lower() for a in query.amenities),
        "hotelId": hotel.id,
        "hotelName": hotel.name,
        "confidence": hotel.confidence,
    }
    blob = json.dumps(canonical, separators=(",", ":"), sort_keys=True).encode("utf-8")
    digest = keccak(blob)
    return "0x" + digest.hex()
