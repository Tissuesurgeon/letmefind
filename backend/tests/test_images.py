from agents.search.images import (
    extract_images_from_html,
    is_usable_image_url,
    normalize_image_url,
    pick_image,
)


def test_og_image_extracted():
    html = """
    <html><head>
      <meta property="og:image" content="https://cf.bstatic.com/xdata/images/hotel/max1024x768/abc.jpg" />
    </head></html>
    """
    imgs = extract_images_from_html(html)
    assert imgs
    assert "bstatic.com" in imgs[0]


def test_skips_favicon_svg_and_unsplash():
    assert not is_usable_image_url("https://example.com/favicon.ico")
    assert not is_usable_image_url("https://example.com/logo.svg")
    assert not is_usable_image_url("https://images.unsplash.com/photo-1.jpg")
    assert is_usable_image_url(
        "https://cf.bstatic.com/xdata/images/hotel/max1024x768/abc.jpg"
    )


def test_relative_image_normalized():
    url = normalize_image_url(
        "/images/hotel/photo.jpg",
        base="https://www.booking.com/hotel/ae/x.html",
    )
    assert url.startswith("https://www.booking.com/images/hotel/")


def test_pick_image_prefers_listing_cdn():
    assert pick_image(
        "",
        "not-a-url",
        "https://images.unsplash.com/photo-1.jpg",
        ["https://cf.bstatic.com/xdata/images/hotel/max1024x768/x.jpg"],
    ).startswith("https://cf.bstatic.com/")
