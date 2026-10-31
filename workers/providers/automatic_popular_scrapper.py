import time
import unicodedata
from typing import Any

import httpx
from anikoto_search_scrapper import (
    get_anime,
    resolve_anime_id,
    save_anime_with_episodes,
    search_anime,
)

ANILIST_GRAPHQL_URL = "https://graphql.anilist.co"
PAGE = 100
MAX_PAGE = 125
PER_PAGE = 25
REQUEST_DELAY_SECONDS = 1.0

POPULAR_ANIME_QUERY = """
query ($page: Int!, $perPage: Int!) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      hasNextPage
    }
    media(type: ANIME, sort: POPULARITY_DESC) {
      id
      title {
        romaji
        english
      }
      popularity
    }
  }
}
"""


def fetch_popular_anime(
    client: httpx.Client,
    page: int = PAGE,
    per_page: int = PER_PAGE,
) -> list[dict[str, Any]]:
    response = client.post(
        ANILIST_GRAPHQL_URL,
        json={
            "query": POPULAR_ANIME_QUERY,
            "variables": {"page": page, "perPage": per_page},
        },
        headers={"Content-Type": "application/json"},
    )
    response.raise_for_status()

    payload = response.json()
    if payload.get("errors"):
        raise ValueError(f"AniList GraphQL returned errors: {payload['errors']}")

    media = (payload.get("data") or {}).get("Page", {}).get("media")
    if not isinstance(media, list):
        raise TypeError("AniList response did not contain a media list")
    return media


def _normalize_title(title: str) -> str:
    normalized = unicodedata.normalize("NFKC", title).casefold()
    return "".join(character for character in normalized if character.isalnum())


def _title_variants(media: dict[str, Any]) -> list[str]:
    titles = media.get("title") or {}
    if not isinstance(titles, dict):
        return []

    variants = []
    seen = set()
    for title in (titles.get("english"), titles.get("romaji")):
        if isinstance(title, str) and title.strip():
            normalized = _normalize_title(title)
            if normalized and normalized not in seen:
                variants.append(title.strip())
                seen.add(normalized)
    return variants


def import_popular_anime(
    client: httpx.Client,
    media: dict[str, Any],
) -> bool:
    titles = _title_variants(media)
    if not titles:
        print(f"Skipping AniList anime {media.get('id')}: no usable title.")
        return False

    for query in titles:
        print(f"Searching Anikoto for {query}...", flush=True)
        results = search_anime(client, query)
        matching_result = next(
            (
                result
                for result in results
                if _normalize_title(result["title"])
                == _normalize_title(query)
            ),
            None,
        )
        if matching_result is None:
            continue

        source_id = resolve_anime_id(client, matching_result["url"])
        if source_id is None:
            print(f"Could not resolve Anikoto source ID for {query}.")
            continue

        anime, episodes = get_anime(source_id)
        database_id = save_anime_with_episodes(anime, episodes)
        print(
            f"Imported {anime.title} (source ID: {anime.source_id}, "
            f"database ID: {database_id}); {len(episodes)} episodes found.",
            flush=True,
        )
        return True

    print(
        f"No exact Anikoto title match for {' / '.join(titles)}; skipping.",
        flush=True,
    )
    return False


def main() -> None:
    try:
        with httpx.Client(timeout=20.0, follow_redirects=True) as client:
            for page in range(PAGE, MAX_PAGE + 1):
                popular_anime = fetch_popular_anime(client, page=page)
                print(
                    f"Fetched {len(popular_anime)} popular anime from AniList "
                    f"(page {page}).",
                    flush=True,
                )

                for index, media in enumerate(popular_anime, start=1):
                    titles = _title_variants(media)
                    label = " / ".join(titles) or str(media.get("id", "unknown"))
                    print(
                        f"\n[page {page}, {index}/{len(popular_anime)}] {label}",
                        flush=True,
                    )
                    try:
                        import_popular_anime(client, media)
                    except (
                        httpx.HTTPError,
                        KeyError,
                        RuntimeError,
                        TypeError,
                        ValueError,
                    ) as error:
                        print(f"Failed to import {label}: {error}", flush=True)

                    if index < len(popular_anime):
                        time.sleep(REQUEST_DELAY_SECONDS)
    except (httpx.HTTPError, ValueError) as error:
        print(f"Failed to fetch AniList popular anime: {error}", flush=True)


if __name__ == "__main__":
    main()
