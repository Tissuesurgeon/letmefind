import pytest

from agents.planner import _heuristic_parse


def test_heuristic_extracts_dubai_budget_amenities():
    text = (
        "Find me a hotel in Dubai under $600 with breakfast, "
        "fast WiFi and a swimming pool."
    )
    req = _heuristic_parse(text)
    assert req.destination.lower() == "dubai"
    assert req.budget == 600
    assert "breakfast" in req.amenities
    assert "wifi" in req.amenities
    assert "pool" in req.amenities


@pytest.mark.asyncio
async def test_hash_stable():
    from hashing import compute_search_hash
    from models import RankedHotel, SearchRequest

    q = SearchRequest(destination="Dubai", budget=600, amenities=["pool"])
    h = RankedHotel(
        id="1",
        name="Test Hotel",
        confidence=90,
        explanation="ok",
        isTopMatch=True,
    )
    a = compute_search_hash("0x1111111111111111111111111111111111111111", q, h)
    b = compute_search_hash("0x1111111111111111111111111111111111111111", q, h)
    assert a == b
    assert a.startswith("0x")
    assert len(a) == 66
