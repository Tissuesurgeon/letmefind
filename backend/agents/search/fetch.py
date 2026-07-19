"""Page Fetcher — Tavily Extract with httpx text fallback."""

from __future__ import annotations

import logging
import re
from typing import Any

import httpx

from agents.search.images import extract_images_from_html, normalize_image_url
from integrations import tavily as tavily_client

logger = logging.getLogger(__name__)


def _strip_html(html: str) -> str:
    text = re.sub(r"(?is)<script[^>]*>.*?</script>", " ", html)
    text = re.sub(r"(?is)<style[^>]*>.*?</style>", " ", text)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


async def _httpx_fetch(url: str) -> tuple[str | None, list[str]]:
    try:
        async with httpx.AsyncClient(
            timeout=20.0,
            follow_redirects=True,
            headers={"User-Agent": "LetMeFindResearchBot/0.1 (+hackathon)"},
        ) as client:
            resp = await client.get(url)
            if resp.status_code >= 400:
                return None, []
            ctype = resp.headers.get("content-type", "")
            if "html" not in ctype and "text" not in ctype:
                return None, []
            html = resp.text
            images = extract_images_from_html(html, page_url=str(resp.url))
            text = _strip_html(html)[:12000] or None
            return text, images
    except Exception as exc:  # noqa: BLE001
        logger.debug("httpx fetch failed %s: %s", url, exc)
        return None, []


def _merge_images(*groups: list[str], page_url: str = "") -> list[str]:
    out: list[str] = []
    for group in groups:
        for raw in group or []:
            url = normalize_image_url(str(raw), base=page_url)
            if url and url not in out:
                out.append(url)
    return out[:8]


async def fetch_pages(hits: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Visit discovered URLs. Returns list of
    {url, title, snippet, raw_content, images}.
    """
    if not hits:
        return []

    urls = [h["url"] for h in hits]
    extracted = await tavily_client.extract_urls(urls)
    by_url = {e["url"]: e for e in extracted}

    pages: list[dict[str, Any]] = []
    for hit in hits:
        url = hit["url"]
        ext = by_url.get(url) or {}
        content = ext.get("raw_content")
        images = list(ext.get("images") or [])
        hit_images = list(hit.get("images") or [])

        if not content:
            content, http_images = await _httpx_fetch(url)
            images = _merge_images(images, http_images, hit_images, page_url=url)
        else:
            images = _merge_images(images, hit_images, page_url=url)

        if not content:
            # Still useful: keep search snippet for extractor
            content = hit.get("content") or ""
        if not content:
            continue
        pages.append(
            {
                "url": url,
                "title": hit.get("title") or "",
                "snippet": hit.get("content") or "",
                "raw_content": content,
                "images": images,
            }
        )

    with_photos = sum(1 for p in pages if p.get("images"))
    logger.info(
        "Fetched content for %d / %d pages (%d with photos)",
        len(pages),
        len(hits),
        with_photos,
    )
    return pages
