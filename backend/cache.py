"""In-memory search result cache keyed by searchHash."""

from __future__ import annotations

from typing import Any

_CACHE: dict[str, dict[str, Any]] = {}


def put(search_hash: str, payload: dict[str, Any]) -> None:
    _CACHE[search_hash] = payload


def get(search_hash: str) -> dict[str, Any] | None:
    return _CACHE.get(search_hash)
