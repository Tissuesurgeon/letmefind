"""LetMeFind FastAPI entrypoint."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from agents.graph import run_search
from cache import put as cache_put
from config import get_settings
from hashing import compute_search_hash
from integrations.monad import credits_of, get_user_searches, verify_credit_spent
from models import (
    CreditsResponse,
    HistoryResponse,
    SaveInput,
    SaveResponse,
    SearchInput,
    SearchResponse,
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("letmefind")

PACK_PRICE_WEI = str(10**18 // 2)  # 0.5 MON
PACK_CREDITS = 10


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    logger.info(
        "LetMeFind API starting (llm=%s, ollama=%s, qwen=%s, tavily=%s, registry=%s)",
        settings.llm_provider,
        settings.ollama_enabled,
        settings.qwen_configured,
        bool(settings.tavily_api_key),
        bool(settings.hotel_registry_address),
    )
    yield


app = FastAPI(title="LetMeFind API", version="0.1.0", lifespan=lifespan)
settings = get_settings()
_cors_origins = settings.cors_origin_list or [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
# Always allow both localhost and 127.0.0.1 for local Next.js (browsers treat them as different origins).
for _origin in ("http://localhost:3000", "http://127.0.0.1:3000"):
    if _origin not in _cors_origins:
        _cors_origins.append(_origin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _valid_address(address: str) -> bool:
    return address.startswith("0x") and len(address) == 42


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/credits/{address}", response_model=CreditsResponse)
async def api_credits(address: str) -> CreditsResponse:
    if not _valid_address(address):
        raise HTTPException(status_code=400, detail="Invalid wallet address")
    bal = credits_of(address)
    if bal is None:
        raise HTTPException(
            status_code=503,
            detail="Registry unavailable — set HOTEL_REGISTRY_ADDRESS",
        )
    return CreditsResponse(
        address=address,
        credits=bal,
        packPriceWei=PACK_PRICE_WEI,
        packCredits=PACK_CREDITS,
    )


@app.post("/api/search", response_model=SearchResponse)
async def api_search(body: SearchInput) -> SearchResponse:
    if not _valid_address(body.wallet_address):
        raise HTTPException(status_code=400, detail="Invalid wallet address")
    if not body.spend_tx_hash or not body.spend_tx_hash.startswith("0x"):
        raise HTTPException(
            status_code=402,
            detail="Payment required — spend 1 credit on-chain before searching",
        )

    if not verify_credit_spent(body.wallet_address, body.spend_tx_hash):
        raise HTTPException(
            status_code=402,
            detail="Invalid or missing CreditSpent transaction for this wallet",
        )

    query, recommendations, assistant_message, error = await run_search(
        body.text.strip()
    )
    if error:
        raise HTTPException(status_code=400, detail=error)
    assert query is not None
    if not recommendations:
        raise HTTPException(
            status_code=404,
            detail=(
                "No hotels found for this query. Try a broader destination "
                "or different amenities."
            ),
        )
    return SearchResponse(
        query=query,
        recommendations=recommendations,
        assistantMessage=assistant_message,
    )


@app.post("/api/save", response_model=SaveResponse)
async def api_save(body: SaveInput) -> SaveResponse:
    if not _valid_address(body.address):
        raise HTTPException(status_code=400, detail="Invalid wallet address")

    search_hash = compute_search_hash(body.address, body.query, body.hotel)
    budget = int(body.query.budget or 0)
    payload = SaveResponse(
        destination=body.query.destination,
        budget=budget,
        recommendedHotel=body.hotel.name,
        confidence=int(body.hotel.confidence),
        searchHash=search_hash,
    )
    cache_put(
        search_hash,
        {
            "address": body.address.lower(),
            "query": body.query.model_dump(by_alias=True),
            "hotel": body.hotel.model_dump(by_alias=True),
            "save": payload.model_dump(by_alias=True),
        },
    )
    return payload


@app.get("/api/history", response_model=HistoryResponse)
async def api_history(
    address: str = Query(..., min_length=42, max_length=42),
) -> HistoryResponse:
    if not address.startswith("0x"):
        raise HTTPException(status_code=400, detail="Invalid wallet address")
    searches = get_user_searches(address)
    return HistoryResponse(searches=searches)


if __name__ == "__main__":
    import uvicorn

    s = get_settings()
    uvicorn.run("main:app", host=s.backend_host, port=s.backend_port, reload=True)
