
import os
import sys
import time
from pathlib import Path
from urllib.parse import urljoin

import httpx
from bs4 import BeautifulSoup
from dotenv import load_dotenv

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from model.anim_model import Anime
from model.episode_model import Episode

from db import save_anime_with_episodes

WORKERS_DIRECTORY = Path(__file__).resolve().parents[1]
load_dotenv(WORKERS_DIRECTORY / "providers" / ".env")
load_dotenv(WORKERS_DIRECTORY / ".env")
load_dotenv(WORKERS_DIRECTORY.parent / ".env")

ANIKOTO_API_BASE_URL = os.getenv("ANIKOTO_BASE_URL")
if not ANIKOTO_API_BASE_URL:
    raise ValueError("ANIKOTO_BASE_URL is missing from your .env file")

BASE_URL = "https://anikoto.cz"

HEADERS = {
    "User-Agent": "AnimeMetadataResearch/1.0",
    "X-Requested-With": "XMLHttpRequest",
    "Accept": "application/json, text/html",
}
MAX_RESULTS = 2


def search_anime(client: httpx.Client, keyword: str) -> list[dict]:
    """Search Anikoto and extract anime titles and page URLs."""

    response = client.get(
        f"{BASE_URL}/ajax/anime/search",
        params={"keyword": keyword},
        headers=HEADERS,
    )
    response.raise_for_status()

    payload = response.json()
    html = payload.get("result", {}).get("html", "")

    soup = BeautifulSoup(html, "html.parser")
    results = []
    seen_urls = set()

    for anchor in soup.select("a[href*='/watch/']"):
        url = urljoin(BASE_URL, anchor.get("href", ""))

        # Avoid duplicate links and unrelated domains.
        if not url.startswith(BASE_URL + "/watch/"):
            continue

        if url in seen_urls:
            continue

        seen_urls.add(url)

        # Prefer the title element used in the search result card.
        title_node = anchor.select_one(".name")
        title = (
            title_node.get_text(" ", strip=True)
            if title_node
            else anchor.get("title") or anchor.get_text(" ", strip=True)
        )

        if title:
            results.append({
                "title": title,
                "url": url,
                "slug": url.rstrip("/").split("/")[-1],
                "source_id": None,
            })

    return results


def resolve_anime_id(client: httpx.Client, page_url: str) -> str | None:
    """Extract the numeric ID from an anime's page HTML."""

    response = client.get(
        page_url,
        headers={"User-Agent": HEADERS["User-Agent"]},
    )
    response.raise_for_status()

    soup = BeautifulSoup(response.text, "html.parser")
    node = soup.select_one("#watch-main[data-id]")

    if node is None:
        return None

    return node.get("data-id")


def get_anime(source_id: str) -> tuple[Anime, list[Episode]]:
    """Fetch and map a series response, including anime metadata and episodes."""

    response = httpx.get(
        f"{ANIKOTO_API_BASE_URL}/series/{source_id}",
        timeout=15.0,
    )
    response.raise_for_status()

    result = response.json()
    data = result.get("data") or {}
    anime_data = data.get("anime")
    episode_data = data.get("episodes") or []

    if not isinstance(anime_data, dict):
        raise TypeError(f"Series response for {source_id} has no anime data")
    if not isinstance(episode_data, list):
        raise TypeError(f"Series response for {source_id} has invalid episodes")

    source_domains = result.get("anikoto_domains") or []
    source = source_domains[0] if source_domains else "anikoto"
    anime = Anime.from_api(anime_data, source)
    episodes = [Episode.from_api(item) for item in episode_data]
    return anime, episodes


def main():
    keyword = input("Enter anime to search: ").strip()

    if not keyword:
        print("Please enter a search keyword.")
        return

    with httpx.Client(timeout=20.0, follow_redirects=True) as client:
        try:
            results = search_anime(client, keyword)
        except (httpx.HTTPError, ValueError) as error:
            print(f"Search failed: {error}")
            return

        if not results:
            print("No results found.")
            return

        results = results[:MAX_RESULTS]
        for index, anime in enumerate(results):
            try:
                anime["source_id"] = resolve_anime_id(
                    client, anime["url"]
                )
                print(
                    f"[{index + 1}/{len(results)}] "
                    f"{anime['title']}: {anime['source_id']}"
                )

                if anime["source_id"] is not None:
                    mapped_anime, episodes = get_anime(anime["source_id"])
                    database_anime_id = save_anime_with_episodes(
                        mapped_anime, episodes
                    )
                    print(f"  Saved anime and episodes (database ID: {database_anime_id})")
                    print(f"  Description: {mapped_anime.description}")
                    print(f"  Total episodes found: {len(episodes)}")
            except (httpx.HTTPError, KeyError, TypeError, ValueError) as error:
                print(f"Failed to process {anime['title']}: {error}")

            # Keep requests sequential and avoid hammering the site.
            if index < len(results) - 1:
                time.sleep(1.0)


if __name__ == "__main__":
    main()
