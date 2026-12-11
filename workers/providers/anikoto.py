
import os
import sys
from pathlib import Path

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


if __name__ == "__main__":
    fetch_recent_anime()
