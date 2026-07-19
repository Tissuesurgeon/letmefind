"""Pydantic models for LetMeFind API and agents."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, ser_json_by_alias=True)


class SearchRequest(CamelModel):
    destination: str
    budget: float | None = None
    check_in: str | None = Field(default=None, alias="checkIn")
    check_out: str | None = Field(default=None, alias="checkOut")
    amenities: list[str] = Field(default_factory=list)
    preferences: list[str] = Field(default_factory=list)


class Hotel(CamelModel):
    id: str
    name: str
    price: float | None = None
    rating: float = 0.0
    location: str = ""
    image: str = ""
    booking_url: str = Field(default="", alias="bookingUrl")
    amenities: list[str] = Field(default_factory=list)
    review_count: int = Field(default=0, alias="reviewCount")
    description: str = ""
    # Domain label (booking.com, tripadvisor.com, merged, …)
    source: str = "web"


class RankedHotel(Hotel):
    confidence: int = Field(ge=0, le=100)
    explanation: str
    is_top_match: bool = Field(default=False, alias="isTopMatch")
    match_reasons: list[str] = Field(default_factory=list, alias="matchReasons")



class SearchInput(CamelModel):
    text: str = Field(min_length=3, max_length=2000)
    wallet_address: str = Field(alias="walletAddress")
    spend_tx_hash: str = Field(alias="spendTxHash")


class CreditsResponse(CamelModel):
    address: str
    credits: int
    pack_price_wei: str = Field(alias="packPriceWei")
    pack_credits: int = Field(alias="packCredits")


class SearchResponse(CamelModel):
    query: SearchRequest
    recommendations: list[RankedHotel]
    assistant_message: str = Field(default="", alias="assistantMessage")


class SaveInput(CamelModel):
    address: str
    query: SearchRequest
    hotel: RankedHotel


class SaveResponse(CamelModel):
    destination: str
    budget: int
    recommended_hotel: str = Field(alias="recommendedHotel")
    confidence: int
    search_hash: str = Field(alias="searchHash")


class SearchRecord(CamelModel):
    user: str
    destination: str
    budget: int
    recommended_hotel: str = Field(alias="recommendedHotel")
    confidence: int
    timestamp: int
    search_hash: str = Field(alias="searchHash")


class HistoryResponse(CamelModel):
    searches: list[SearchRecord]
