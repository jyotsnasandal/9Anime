
import os
import sys
from pathlib import Path

import httpx
from dotenv import load_dotenv

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from model.anim_model import Anime
from model.episode_model import Episode
from db import save_anime_with_episodes


load_dotenv()

anikoto_base_url = os.getenv("ANIKOTO_BASE_URL")

if not anikoto_base_url:
    raise ValueError("ANIKOTO_BASE_URL is missing from your .env file")

page = 1
per_page = 20


def get_episodes(source_id: str) -> list[Episode]:
    episodes = []

    try:
        response = httpx.get(
            f"{anikoto_base_url}/series/{source_id}",
            timeout=15.0,
        )
        response.raise_for_status()

        result = response.json()

        # Episodes are nested inside data
        data = result.get("data") or {}
        episode_list = data.get("episodes", [])

        for item in episode_list:
            episode = Episode.from_api(
                data=item,
            )

            episodes.append(episode)

        return episodes

    except httpx.HTTPError as error:
        print(f"Failed to fetch episodes for anime {source_id}: {error}")

    except (ValueError, KeyError, TypeError) as error:
        print(f"Unexpected episode response for anime {source_id}: {error}")

    return episodes


def fetch_recent_anime():
    page = 1
    per_page = 20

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
                    print(f"Title: {anime.title}")
                    print(f"Year: {anime.year}")
                    print(f"Slug: {anime.slug}")
                    print(f"Aired: {anime.aired_on}")
                    print(f"Genres: {anime.genres}")
                    print(f"Studios: {anime.studios}")

                    # Fetch and map this anime's episodes
                    episodes = get_episodes(anime.source_id)
                    save_anime_with_episodes(anime, episodes)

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
