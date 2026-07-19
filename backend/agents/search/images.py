"""Helpers to collect and normalize listing-platform hotel photo URLs."""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import urljoin, urlparse

# Prefer large hotel/listing photos; skip chrome.
_SKIP_FRAGMENTS = (
    "1x1",
    "pixel",
    "spacer",
    "favicon",
    "logo",
    "sprite",
    "icon-",
    "/icon/",
    ".svg",
    "data:image",
    "gravatar",
    "avatar",
    "blank.gif",
    "placeholder",
    "unsplash.com",
    "picsum.photos",
    "placehold",
)

# Only accept photos from known OTA / brand CDNs (listing platforms).
_OTA_HOST_HINTS = (
    "bstatic.com",
    "booking.com",
    "tacdn.com",
    "tripadvisor.com",
    "agoda.net",
    "agoda.com",
    "hdslb.com",  # sometimes used by travel sites
    "hotels.com",
    "expedia.com",
    "expediagroup.com",
    "trivago.com",
    "kayak.com",
    "marriott.com",
    "hilton.com",
    "hyatt.com",
    "ihg.com",
    "wyndhamhotels.com",
    "radissonhotels.com",
    "accor.com",
    "staticflickr.com",
    "cloudfront.net",
    "akamaized.net",
    "scene7.com",
    "travel-assets.com",
    "media-cdn",
)


def is_listing_image_url(url: str) -> bool:
    """True only for usable images on listing-platform / OTA CDNs."""
    u = (url or "").strip()
    if not u.startswith(("http://", "https://")):
        return False
    if len(u) > 800:
        return False
    lowered = u.lower()
    if any(s in lowered for s in _SKIP_FRAGMENTS):
        return False
    host = urlparse(u).netloc.lower().removeprefix("www.")
    if not any(h in host or h in lowered for h in _OTA_HOST_HINTS):
        return False
    path = urlparse(u).path.lower()
    if any(path.endswith(ext) for ext in (".jpg", ".jpeg", ".png", ".webp", ".avif")):
        return True
    # CDN paths often omit extensions
    return any(
        token in lowered
        for token in ("/image", "/images/", "/photo", "/photos/", "max1024", "max500")
    )


# Back-compat alias used by tests / callers
def is_usable_image_url(url: str) -> bool:
    return is_listing_image_url(url)


def normalize_image_url(url: str, *, base: str = "") -> str:
    u = (url or "").strip().strip("\"'")
    if not u:
        return ""
    if u.startswith("//"):
        u = "https:" + u
    elif base and u.startswith("/"):
        u = urljoin(base, u)
    return u if is_listing_image_url(u) else ""


def extract_images_from_html(html: str, *, page_url: str = "") -> list[str]:
    """Pull og/twitter images and a few large <img> candidates from HTML."""
    if not html:
        return []
    found: list[str] = []

    meta_patterns = (
        r'<meta[^>]+property=["\']og:image(?::secure_url)?["\'][^>]+content=["\']([^"\']+)["\']',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image(?::secure_url)?["\']',
        r'<meta[^>]+name=["\']twitter:image(?::src)?["\'][^>]+content=["\']([^"\']+)["\']',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image(?::src)?["\']',
        r'<link[^>]+rel=["\']image_src["\'][^>]+href=["\']([^"\']+)["\']',
    )
    for pat in meta_patterns:
        for m in re.finditer(pat, html, flags=re.I):
            url = normalize_image_url(m.group(1), base=page_url)
            if url and url not in found:
                found.append(url)

    for m in re.finditer(
        r'<img[^>]+(?:src|data-src|data-lazy-src)=["\']([^"\']+)["\']',
        html,
        flags=re.I,
    ):
        url = normalize_image_url(m.group(1), base=page_url)
        if url and url not in found:
            found.append(url)
        if len(found) >= 8:
            break

    return found[:8]


def filter_listing_images(urls: list[Any], *, base: str = "") -> list[str]:
    out: list[str] = []
    for raw in urls or []:
        url = normalize_image_url(str(raw or ""), base=base)
        if url and url not in out:
            out.append(url)
    return out


def pick_image(*candidates: Any) -> str:
    """Return the first listing-platform image URL from mixed candidates."""
    for c in candidates:
        if isinstance(c, str):
            url = normalize_image_url(c)
            if url:
                return url
        elif isinstance(c, (list, tuple)):
            for item in c:
                url = normalize_image_url(str(item or ""))
                if url:
                    return url
    return ""
