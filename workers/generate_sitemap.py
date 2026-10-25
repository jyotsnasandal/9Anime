import html
import os
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import quote

import httpx
from dotenv import load_dotenv

SITE_URL = "https://9anime.onslate.in"
PAGE_SIZE = 1000
MAX_URLS_PER_SITEMAP = 50_000
MAX_SITEMAP_BYTES = 50 * 1024 * 1024
SITEMAP_NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9"
WORKERS_DIRECTORY = Path(__file__).resolve().parent
PUBLIC_DIRECTORY = WORKERS_DIRECTORY.parent / "frontend" / "public"


def get_environment() -> tuple[str, str]:
    load_dotenv(WORKERS_DIRECTORY / ".env")
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SECRET_KEY")
    if not supabase_url or not supabase_key:
        raise RuntimeError(
            "Set SUPABASE_URL and SUPABASE_SECRET_KEY in workers/.env "
            "or the process environment."
        )
    return supabase_url.rstrip("/"), supabase_key


def fetch_rows(
    client: httpx.Client,
    supabase_url: str,
    supabase_key: str,
    table: str,
    columns: str,
) -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    offset = 0
    headers = {
        "apikey": supabase_key,
        "Prefer": "count=exact",
        "Range-Unit": "items",
    }

    while True:
        end = offset + PAGE_SIZE - 1
        response = client.get(
            f"{supabase_url}/rest/v1/{table}",
            params={
                "select": columns,
                "order": "id.asc",
            },
            headers={**headers, "Range": f"{offset}-{end}"},
        )
        try:
            response.raise_for_status()
        except httpx.HTTPStatusError as error:
            raise RuntimeError(
                f"Supabase anime query failed with HTTP {response.status_code}."
            ) from error

        try:
            batch = response.json()
        except ValueError as error:
            raise RuntimeError(
                "Supabase returned invalid JSON for anime rows."
            ) from error
        if not isinstance(batch, list) or any(
            not isinstance(row, dict) for row in batch
        ):
            raise RuntimeError("Supabase returned an unexpected anime response shape.")

        content_range = response.headers.get("content-range", "")
        if content_range == "*/0" and not batch and offset == 0:
            break
        match = re.fullmatch(r"(\d+)-(\d+)/(\d+)", content_range)
        if not match:
            raise RuntimeError(
                "Supabase did not return an exact Content-Range; refusing to "
                "generate a potentially incomplete sitemap."
            )
        first, last, total = (int(value) for value in match.groups())
        if first != offset or last - first + 1 != len(batch):
            raise RuntimeError(
                "Supabase pagination response did not match the requested range."
            )

        rows.extend(batch)
        offset += len(batch)
        if offset >= total:
            break
        if not batch:
            raise RuntimeError(
                f"Supabase returned no rows before the reported total of {total}."
            )

    return rows


def canonical_anime_url(slug: object) -> str | None:
    if not isinstance(slug, str) or not slug or slug != slug.strip():
        return None
    if slug in {".", ".."} or any(
        character in slug for character in ("/", "\\", "?", "#")
    ):
        return None
    if any(ord(character) < 32 or ord(character) == 127 for character in slug):
        return None
    return f"{SITE_URL}/anime/{quote(slug, safe='-._~')}"


def build_sitemap_urls(
    anime_rows: list[dict[str, object]],
) -> tuple[list[str], int]:
    valid_anime: list[tuple[int, str]] = []
    skipped_anime = 0
    for anime in anime_rows:
        anime_id = anime.get("id")
        anime_url = canonical_anime_url(anime.get("slug"))
        if (
            not isinstance(anime_id, int)
            or isinstance(anime_id, bool)
            or anime_id < 1
            or anime_url is None
        ):
            skipped_anime += 1
            continue
        valid_anime.append((anime_id, anime_url))

    slug_counts = Counter(url for _, url in valid_anime)
    anime_url_by_id: dict[int, str] = {}
    for anime_id, anime_url in valid_anime:
        if slug_counts[anime_url] > 1:
            skipped_anime += 1
            continue
        anime_url_by_id[anime_id] = anime_url

    urls = [f"{SITE_URL}/"]
    seen_urls = {urls[0]}

    def add_url(url: str) -> None:
        if url not in seen_urls:
            urls.append(url)
            seen_urls.add(url)

    for anime_url in anime_url_by_id.values():
        add_url(anime_url)

    return urls, skipped_anime


def _render_urlset(urls: list[str]) -> bytes:
    locations = "\n".join(
        f"  <url><loc>{html.escape(url, quote=True)}</loc></url>" for url in urls
    )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="{SITEMAP_NAMESPACE}">\n{locations}\n</urlset>\n'
    ).encode()


def create_sitemap_files(urls: list[str]) -> dict[str, bytes]:
    unique_urls = list(dict.fromkeys(urls))
    chunks: list[list[str]] = []
    current: list[str] = []

    for url in unique_urls:
        candidate = [*current, url]
        if current and (
            len(candidate) > MAX_URLS_PER_SITEMAP
            or len(_render_urlset(candidate)) > MAX_SITEMAP_BYTES
        ):
            chunks.append(current)
            current = [url]
        else:
            current = candidate
        if len(_render_urlset(current)) > MAX_SITEMAP_BYTES:
            raise ValueError("A URL exceeds the sitemap protocol's 50 MB limit.")

    if current:
        chunks.append(current)
    if not chunks:
        chunks.append([])

    if len(chunks) == 1:
        return {"sitemap.xml": _render_urlset(chunks[0])}

    files = {
        f"sitemap-{index}.xml": _render_urlset(chunk)
        for index, chunk in enumerate(chunks, start=1)
    }
    sitemap_entries = "\n".join(
        "  <sitemap><loc>"
        + html.escape(f"{SITE_URL}/{filename}", quote=True)
        + "</loc></sitemap>"
        for filename in files
    )
    files["sitemap.xml"] = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<sitemapindex xmlns="{SITEMAP_NAMESPACE}">\n'
        f"{sitemap_entries}\n</sitemapindex>\n"
    ).encode()
    return files


def generate_sitemap() -> tuple[int, int]:
    supabase_url, supabase_key = get_environment()
    with httpx.Client(timeout=30.0) as client:
        anime_rows = fetch_rows(client, supabase_url, supabase_key, "anime", "id,slug")

    urls, skipped_anime = build_sitemap_urls(anime_rows)

    files = create_sitemap_files(urls)
    PUBLIC_DIRECTORY.mkdir(parents=True, exist_ok=True)
    for filename, contents in files.items():
        temporary_path = PUBLIC_DIRECTORY / f".{filename}.tmp"
        temporary_path.write_bytes(contents)
        temporary_path.replace(PUBLIC_DIRECTORY / filename)

    print(
        f"Generated {len(urls)} unique homepage and anime-detail URLs from "
        f"{len(anime_rows)} anime rows ({skipped_anime} rows skipped for invalid "
        "or duplicate slugs)."
    )
    print(f"Wrote {', '.join(files)} to {PUBLIC_DIRECTORY}")
    return len(anime_rows), len(urls)


if __name__ == "__main__":
    try:
        generate_sitemap()
    except (httpx.HTTPError, OSError, RuntimeError, ValueError) as error:
        print(f"Sitemap generation failed: {error}", file=sys.stderr)
        sys.exit(1)
