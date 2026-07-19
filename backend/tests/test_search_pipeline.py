import pytest

from agents.search.dedupe import dedupe_hotels
from agents.search.queries import generate_queries
from models import Hotel, SearchRequest


def test_generate_queries_covers_sites():
    req = SearchRequest(
        destination="Dubai",
        budget=600,
        amenities=["breakfast", "pool"],
    )
    queries = generate_queries(req)
    assert len(queries) >= 4
    blob = " ".join(queries).lower()
    assert "dubai" in blob
    assert "booking.com" in blob
    assert "agoda.com" in blob or "tripadvisor" in blob


def test_dedupe_merges_same_hotel():
    a = Hotel(
        id="1",
        name="Ocean View Resort",
        price=520,
        rating=4.2,
        location="Dubai Marina",
        image="",
        bookingUrl="https://www.tripadvisor.com/x",
        source="tripadvisor.com",
    )
    b = Hotel(
        id="2",
        name="Ocean View Resort Hotel",
        price=480,
        rating=4.6,
        location="Dubai Marina",
        image="https://cf.bstatic.com/xdata/images/hotel/max1024x768/x.jpg",
        bookingUrl="https://www.booking.com/hotel/x",
        amenities=["pool"],
        source="booking.com",
    )
    merged = dedupe_hotels([a, b])
    assert len(merged) == 1
    assert merged[0].price == 480
    assert merged[0].rating == 4.6
    assert merged[0].source == "merged"
    assert "pool" in merged[0].amenities
    assert "bstatic.com" in merged[0].image


@pytest.mark.asyncio
async def test_research_returns_empty_without_tavily(monkeypatch):
    from agents.search import pipeline
    from config import get_settings

    get_settings.cache_clear()
    monkeypatch.setenv("TAVILY_API_KEY", "")
    get_settings.cache_clear()

    # Force settings object without tavily
    from config import Settings

    monkeypatch.setattr(
        "agents.search.web_search.tavily_client.search",
        lambda *a, **k: _async_empty(),
    )

    async def _async_empty(*_a, **_k):
        return []

    monkeypatch.setattr(
        "integrations.tavily.search",
        _async_empty,
    )
    monkeypatch.setattr(
        "agents.search.web_search.discover_pages",
        _async_empty,
    )

    req = SearchRequest(destination="Dubai", budget=600)
    result = await pipeline.run_research(req)
    assert result == []
