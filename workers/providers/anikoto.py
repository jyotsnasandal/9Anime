import argparse
import os
import sys
import time
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from model.anim_model import Anime
from model.episode_model import Episode

from db import save_anime_with_episodes

WORKERS_DIRECTORY = Path(__file__).resolve().parents[1]
load_dotenv(WORKERS_DIRECTORY / "providers" / ".env")
load_dotenv(WORKERS_DIRECTORY / ".env")
load_dotenv(WORKERS_DIRECTORY.parent / ".env")

anikoto_base_url = os.getenv("ANIKOTO_BASE_URL")

if not anikoto_base_url:
    raise ValueError("ANIKOTO_BASE_URL is missing from your .env file")

page = 1
per_page = 40


def get_series(source_id: str, source: str) -> tuple[Anime | None, list[Episode]]:
    try:
        response = httpx.get(
            f"{anikoto_base_url}/series/{source_id}",
            timeout=15.0,
        )
        response.raise_for_status()

        result = response.json()
        if not isinstance(result, dict):
            raise TypeError("Series response is not a JSON object")

        data = result.get("data") or {}
        if not isinstance(data, dict):
            raise TypeError("Series response has invalid data")

        anime_data = data.get("anime")
        series_anime = (
            Anime.from_api(anime_data, source)
            if isinstance(anime_data, dict)
            else None
        )
        episode_list = data.get("episodes") or []
        if not isinstance(episode_list, list):
            raise TypeError("Series response has invalid episodes")

        episodes = [Episode.from_api(item) for item in episode_list]
        return series_anime, episodes

    except httpx.HTTPError as error:
        print(f"Failed to fetch series for anime {source_id}: {error}")

    except (ValueError, KeyError, TypeError) as error:
        print(f"Unexpected series response for anime {source_id}: {error}")

    return None, []


def fetch_recent_anime():
    page = 1
    per_page = 40

    while True:
        try:
            response = httpx.get(
                f"{anikoto_base_url}/recent-anime",
                params={"page": page, "per_page": per_page},
                timeout=15.0,
            )
            response.raise_for_status()

            result = response.json()

            source_domains = result.get("anikoto_domains") or []
            source = source_domains[0] if source_domains else "anikoto"

            anime_list = result.get("data", [])

            if not anime_list:
                print("No more anime found. Stopping.")
                break

            for item in anime_list:
                try:
                    anime = Anime.from_api(item, source)

                    print(f"\nAnime ID: {anime.source_id}")
                  

                    # Fetch and map this anime's episodes
                    series_anime, episodes = get_series(anime.source_id, source)
                    save_anime_with_episodes(series_anime or anime, episodes)

                    print(f"Total episodes found: {len(episodes)}")

                    for episode in episodes:
                        print(
                            f"  Episode {episode.number}: "
                            f"{episode.title} "
                            f"(ID: {episode.source_id})"
                        )

                except (ValueError, KeyError, TypeError) as error:
                    print(f"Failed to process anime: {error}")
                    continue

            print(f"\nPage {page} processed successfully.")
            page += 1

        except httpx.HTTPError as error:
            print(f"Request failed: {error}")
            break

        except (ValueError, KeyError, TypeError) as error:
            print(f"Unexpected response: {error}")
            break


# ---------------------------------------------------------------------------
# Metadata population (merged from populate_db.py)
#
# The /recent-anime list already carries rating, is_dub, is_sub, duration,
# score and the ids for every anime, so metadata is read from the list pages
# (about 250 requests at 40 per page) instead of one /series request per anime.
# ---------------------------------------------------------------------------

POPULATE_PAGE_SIZE = 40
PAGE_ATTEMPTS = 3


def _integer_or_none(value: Any) -> int | None:
    if value is None or value == "":
        return None
    return int(value)


def _float_or_none(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return float(value)


def _text_or_none(value: Any) -> str | None:
    # The API sends "" and the string "None" for missing values.
    if value is None:
        return None
    text = str(value).strip()
    return None if text in ("", "None") else text


def _metadata_from_api(anime: dict[str, Any]) -> dict[str, Any]:
    terms_by_type = anime.get("terms_by_type") or {}
    if not isinstance(terms_by_type, dict):
        raise TypeError("Anime item has invalid terms_by_type data")

    types = terms_by_type.get("type") or []
    if not isinstance(types, list):
        raise TypeError("Anime item has invalid type data")

    anime_type = ", ".join(str(value) for value in types) or None
    return {
        "rating": _text_or_none(anime.get("rating")),
        "is_dub": _integer_or_none(anime.get("is_dub")),
        "is_sub": _integer_or_none(anime.get("is_sub")),
        "duration": _text_or_none(anime.get("duration")),
        "score": _float_or_none(anime.get("score")),
        "type": anime_type,
        "mal_id": _integer_or_none(anime.get("mal_id")),
        "ani_id": _integer_or_none(anime.get("ani_id")),
        "s_id": _integer_or_none(anime.get("s_id")),
    }


def _fetch_page(client: httpx.Client, page_number: int) -> list[dict[str, Any]]:
    last_error: Exception | None = None

    for attempt in range(1, PAGE_ATTEMPTS + 1):
        try:
            response = client.get(
                f"{anikoto_base_url.rstrip('/')}/recent-anime",
                params={"page": page_number, "per_page": POPULATE_PAGE_SIZE},
            )
            response.raise_for_status()

            result = response.json()
            if not isinstance(result, dict):
                raise TypeError("Response is not a JSON object")

            items = result.get("data") or []
            if not isinstance(items, list):
                raise TypeError("Response has invalid data")

            return items
        except (httpx.HTTPError, ValueError, TypeError) as error:
            last_error = error
            print(
                f"Page {page_number} attempt {attempt}/{PAGE_ATTEMPTS} failed: "
                f"{error}",
                flush=True,
            )
            time.sleep(attempt)

    raise RuntimeError(
        f"Page {page_number} failed after {PAGE_ATTEMPTS} attempts"
    ) from last_error


def populate_db() -> None:
    from db import get_anime_source_records, update_anime_metadata

    database_ids = {
        str(record["source_id"]): record["id"]
        for record in get_anime_source_records()
        if record.get("source_id") and record.get("id") is not None
    }
    print(f"Found {len(database_ids)} anime records to populate.", flush=True)

    seen: set[str] = set()
    updated = 0
    failures = 0
    page_number = 1

    with httpx.Client(timeout=15.0) as client:
        while True:
            try:
                items = _fetch_page(client, page_number)
            except RuntimeError as error:
                print(f"Stopping: {error}", flush=True)
                failures += 1
                break

            if not items:
                break

            for item in items:
                if not isinstance(item, dict):
                    continue

                source_id = str(item.get("id"))
                database_id = database_ids.get(source_id)
                if database_id is None:
                    continue  # not in our database

                try:
                    update_anime_metadata(
                        int(database_id),
                        _metadata_from_api(item),
                    )
                except (ValueError, TypeError) as error:
                    failures += 1
                    print(
                        f"Failed to populate source ID {source_id}: {error}",
                        flush=True,
                    )
                    continue

                seen.add(source_id)
                updated += 1

            print(
                f"Page {page_number} done: {updated} updated so far.",
                flush=True,
            )
            page_number += 1

    missing = sorted(set(database_ids) - seen)
    print(
        f"Population finished: {updated} updated, {failures} failed, "
        f"{len(missing)} not found in the API list.",
        flush=True,
    )
    if missing:
        print(
            f"Not found (first 5): {missing[:5]}. If the list changed while "
            "this ran, run it again.",
            flush=True,
        )
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Anikoto provider tasks")
    parser.add_argument(
        "command",
        nargs="?",
        choices=["fetch", "populate"],
        default="fetch",
        help="fetch: import recent anime and episodes (default). "
        "populate: fill metadata for anime already in the database.",
    )
    args = parser.parse_args()

    if args.command == "populate":
        populate_db()
    else:
        fetch_recent_anime()