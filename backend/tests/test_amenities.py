from agents.search.amenities import enrich_amenities


def test_enrich_finds_booking_style_facilities():
    text = (
        "Free WiFi throughout. Outdoor swimming pool and fitness center. "
        "On-site restaurant and bar. Air conditioning in all rooms. "
        "24-hour front desk and free parking. Breakfast buffet available."
    )
    found = enrich_amenities(text)
    labels = {x.lower() for x in found}
    assert "free wifi" in labels
    assert "swimming pool" in labels
    assert "fitness center" in labels
    assert "restaurant" in labels
    assert "air conditioning" in labels
    assert "parking" in labels or "free parking" in labels
    assert len(found) >= 6


def test_enrich_merges_existing_tokens():
    found = enrich_amenities("quiet hotel", existing=["wifi", "pool", "spa"])
    labels = {x.lower() for x in found}
    assert "free wifi" in labels
    assert "swimming pool" in labels
    assert "spa" in labels
