import argparse
import os
import sys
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
# ---------------------------------------------------------------------------


def _integer_or_none(value: Any) -> int | None:
    if value is None or value == "":
        return None
    return int(value)


def _float_or_none(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return float(value)


def _metadata_from_api(anime: dict[str, Any]) -> dict[str, Any]:
    terms_by_type = anime.get("terms_by_type") or {}
    if not isinstance(terms_by_type, dict):
        raise TypeError("Series response has invalid terms_by_type data")

    types = terms_by_type.get("type") or []
    if not isinstance(types, list):
        raise TypeError("Series response has invalid type data")

    anime_type = ", ".join(str(value) for value in types) or None
    return {
        "rating": anime.get("rating"),
        "is_dub": _integer_or_none(anime.get("is_dub")),
        "is_sub": _integer_or_none(anime.get("is_sub")),
        "duration": anime.get("duration"),
        "score": _float_or_none(anime.get("score")),
        "type": anime_type,
        "mal_id": _integer_or_none(anime.get("mal_id")),
        "ani_id": _integer_or_none(anime.get("ani_id")),
        "s_id": _integer_or_none(anime.get("s_id")),
    }


def populate_db() -> None:
    from db import get_anime_source_records, update_anime_metadata

    records = get_anime_source_records()
    print(f"Found {len(records)} anime records to populate.", flush=True)
    failures = 0

    with httpx.Client(timeout=15.0) as client:
        for index, record in enumerate(records, start=1):
            source_id = record.get("source_id")
            database_id = record.get("id")
            print(
                f"[{index}/{len(records)}] Processing source ID {source_id}",
                flush=True,
            )

            if not source_id or database_id is None:
                print(
                    f"Skipping record with missing database/source ID: {record}",
                    flush=True,
                )
                failures += 1
                continue

            try:
                response = client.get(
                    f"{anikoto_base_url.rstrip('/')}/series/{source_id}"
                )
                response.raise_for_status()

                result = response.json()
                if not isinstance(result, dict):
                    raise TypeError("Series response is not a JSON object")
                if result.get("ok") is False:
                    raise ValueError("Anikoto API returned ok=false")

                data = result.get("data")
                anime = data.get("anime") if isinstance(data, dict) else None
                if not isinstance(anime, dict):
                    raise TypeError("Series response has no anime data")
                if str(anime.get("id")) != str(source_id):
                    raise ValueError(
                        f"Response ID {anime.get('id')} does not match "
                        f"requested source ID {source_id}"
                    )

                update_anime_metadata(
                    int(database_id),
                    _metadata_from_api(anime),
                )
                print(
                    f"Updated and verified source ID {source_id}.",
                    flush=True,
                )
            except (
                httpx.HTTPError,
                ValueError,
                TypeError,
            ) as error:
                failures += 1
                print(
                    f"Failed to populate source ID {source_id}: {error}",
                    flush=True,
                )

    print(
        f"Population finished: {len(records) - failures} updated, "
        f"{failures} failed or skipped.",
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