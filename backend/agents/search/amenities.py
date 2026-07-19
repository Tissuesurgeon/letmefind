"""Booking.com-style facility catalog + text enrichment."""

from __future__ import annotations

import re

# (canonical_id, display_label, category, match patterns)
# Categories mirror how OTAs group facilities on property pages.
_FACILITIES: list[tuple[str, str, str, tuple[str, ...]]] = [
    # Most popular / property
    ("free_wifi", "Free WiFi", "Popular", ("free wifi", "free wi-fi", "complimentary wifi", "wifi", "wi-fi", "wireless internet")),
    ("pool", "Swimming pool", "Popular", ("swimming pool", "outdoor pool", "indoor pool", "pool")),
    ("parking", "Parking", "Popular", ("free parking", "private parking", "parking", "car park")),
    ("breakfast", "Breakfast", "Popular", ("free breakfast", "breakfast included", "breakfast buffet", "breakfast")),
    ("restaurant", "Restaurant", "Popular", ("restaurant", "on-site restaurant")),
    ("bar", "Bar", "Popular", ("bar", "lounge bar", "cocktail bar")),
    ("fitness", "Fitness center", "Popular", ("fitness center", "fitness centre", "gym", "fitness room")),
    ("spa", "Spa", "Popular", ("spa and wellness", "spa centre", "spa center", "wellness centre", "spa")),
    ("ac", "Air conditioning", "Popular", ("air conditioning", "air-conditioned", "a/c", "climate control")),
    ("front_desk_24h", "24-hour front desk", "Popular", ("24-hour front desk", "24 hour front desk", "24h front desk", "reception 24")),
    ("airport_shuttle", "Airport shuttle", "Popular", ("airport shuttle", "airport transfer", "shuttle to airport")),
    ("non_smoking", "Non-smoking rooms", "Popular", ("non-smoking rooms", "non smoking rooms", "smoke-free", "non-smoking")),
    ("family_rooms", "Family rooms", "Popular", ("family rooms", "family room")),
    ("room_service", "Room service", "Popular", ("room service",)),
    ("beach", "Beach", "Popular", ("private beach", "beachfront", "beach access", "beach")),
    ("hot_tub", "Hot tub/Jacuzzi", "Popular", ("hot tub", "jacuzzi", "whirlpool")),
    ("sauna", "Sauna", "Wellness", ("sauna",)),
    ("garden", "Garden", "Outdoors", ("garden",)),
    ("terrace", "Terrace", "Outdoors", ("terrace", "rooftop terrace")),
    ("balcony", "Balcony", "Outdoors", ("balcony", "private balcony")),
    ("bbq", "BBQ facilities", "Outdoors", ("bbq", "barbecue", "barbeque")),
    ("elevator", "Elevator", "General", ("elevator", "lift")),
    ("concierge", "Concierge", "General", ("concierge",)),
    ("laundry", "Laundry", "General", ("laundry", "laundry service", "washing machine")),
    ("luggage", "Luggage storage", "General", ("luggage storage", "baggage storage")),
    ("safe", "Safety deposit box", "General", ("safety deposit box", "in-room safe", "safe box")),
    ("pets", "Pets allowed", "General", ("pets allowed", "pet friendly", "pet-friendly")),
    ("wheelchair", "Wheelchair accessible", "Accessibility", ("wheelchair accessible", "disabled access", "accessible rooms")),
    ("ev_charging", "EV charging", "General", ("ev charging", "electric vehicle charging", "ev charger")),
    ("business", "Business center", "Business", ("business center", "business centre", "meeting rooms", "conference room")),
    ("kids_club", "Kids' club", "Family", ("kids club", "kids' club", "children's club")),
    ("playground", "Playground", "Family", ("playground", "children's playground")),
    ("crib", "Cribs available", "Family", ("crib", "baby cot", "cot available")),
    ("minibar", "Minibar", "Room", ("minibar", "mini-bar")),
    ("kitchen", "Kitchen", "Room", ("kitchenette", "full kitchen", "kitchen")),
    ("tv", "Flat-screen TV", "Room", ("flat-screen tv", "flat screen tv", "smart tv", "cable tv")),
    ("bathtub", "Bathtub", "Bathroom", ("bathtub", "bath tub", "spa bath")),
    ("shower", "Shower", "Bathroom", ("walk-in shower", "rain shower", "shower")),
    ("hairdryer", "Hairdryer", "Bathroom", ("hairdryer", "hair dryer")),
    ("toiletries", "Free toiletries", "Bathroom", ("free toiletries", "toiletries")),
]


def enrich_amenities(*texts: str, existing: list[str] | None = None) -> list[str]:
    """Return canonical facility labels found in text + any existing tokens."""
    blob = " ".join(t for t in texts if t).lower()
    blob = re.sub(r"\s+", " ", blob)

    found: list[str] = []
    seen: set[str] = set()

    def add(label: str) -> None:
        key = label.lower()
        if key in seen:
            return
        seen.add(key)
        found.append(label)

    # Prefer longer pattern matches first within each facility
    for _fid, label, _cat, patterns in _FACILITIES:
        ordered = sorted(patterns, key=len, reverse=True)
        if any(p in blob for p in ordered):
            add(label)

    # Map leftover existing tokens into catalog labels when possible
    for raw in existing or []:
        token = str(raw).strip().lower()
        if not token:
            continue
        matched = False
        for _fid, label, _cat, patterns in _FACILITIES:
            if token == label.lower() or token in patterns or any(token in p or p in token for p in patterns):
                add(label)
                matched = True
                break
        if not matched and 2 <= len(token) <= 40:
            # Keep unknown short amenity as title-ish label
            add(token.replace("_", " ").title())

    return found[:40]
