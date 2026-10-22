import os
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv
from model.anim_model import Anime
from model.episode_model import Episode

load_dotenv(Path(__file__).with_name(".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise ValueError(
        "SUPABASE_URL and SUPABASE_SECRET_KEY must be set in workers/.env"
    )

REST_URL = f"{SUPABASE_URL.rstrip('/')}/rest/v1"


def _request(
    method: str,
    table: str,
    *,
    params: dict[str, str] | None = None,
    payload: dict[str, Any] | None = None,
    prefer: str = "return=representation",
) -> list[dict[str, Any]]:
    response = httpx.request(
        method,
        f"{REST_URL}/{table}",
        headers={
            "apikey": SUPABASE_SECRET_KEY,
            "Content-Type": "application/json",
            "Prefer": prefer,
        },
        params=params,
        json=payload,
        timeout=15.0,
    )
    try:
        response.raise_for_status()
    except httpx.HTTPStatusError as error:
        raise RuntimeError(
            f"Supabase {method} /{table} returned HTTP "
            f"{response.status_code}: {response.text}"
        ) from error
    if not response.content:
        return []
    return response.json()


def _save_row(
    table: str,
    lookup: dict[str, str],
    payload: dict[str, Any],
) -> int:
    existing = _request(
        "GET",
        table,
        params={**lookup, "select": "id"},
    )

    if existing:
        row_id = existing[0]["id"]
        updated = _request(
            "PATCH",
            table,
            params={"id": f"eq.{row_id}", "select": "id"},
            payload=payload,
        )
        return updated[0]["id"] if updated else row_id

    inserted = _request("POST", table, payload=payload)
    if not inserted:
        raise RuntimeError(f"Supabase did not return the inserted {table} row")
    return inserted[0]["id"]


def save_anime(anime: Anime) -> int:
    return _save_row(
        "anime",
        {
            "source_id": f"eq.{anime.source_id}",
            "source": f"eq.{anime.source}",
        },
        {
            "source_id": anime.source_id,
            "source": anime.source,
            "title": anime.title,
            "slug": anime.slug,
            "description": anime.description,
            "aired_on": anime.aired_on,
            "poster": anime.poster,
            "status": anime.status,
            "background_image": anime.background_image,
            "genres": anime.genres,
            "studios": anime.studios,
        },
    )


def save_episode(anime_id: int, episode: Episode, source_name: str) -> int:
    lookup = {"source_episode_id": f"eq.{episode.source_id}"}
    existing = _request(
        "GET",
        "episodes",
        params={**lookup, "select": "id"},
    )
    if existing:
        episode_id = existing[0]["id"]
        print(
            f"Episode {episode.source_id} already exists in the database; "
            "skipping."
        )
        return episode_id

    inserted = _request(
        "POST",
        "episodes",
        params={"on_conflict": "source_episode_id"},
        payload={
            "anime_id": anime_id,
            "source_episode_id": episode.source_id,
            "episode_number": episode.number,
            "title": episode.title,
            "jp_title": episode.jp_title,
            "updated_at": episode.updated_at,
        },
        prefer="resolution=ignore-duplicates,return=representation",
    )
    if inserted:
        episode_id = inserted[0]["id"]
    else:
        existing = _request(
            "GET",
            "episodes",
            params={**lookup, "select": "id"},
        )
        if not existing:
            raise RuntimeError(
                f"Supabase did not return the inserted episodes row "
                f"for source episode {episode.source_id}"
            )
        print(
            f"Episode {episode.source_id} already exists in the database; "
            "skipping."
        )
        return existing[0]["id"]

    for language_type, url in (
        ("sub", episode.sub_url),
        ("dub", episode.dub_url),
    ):
        if url is None:
            continue

        _save_row(
            "episode_sources",
            {
                "episode_id": f"eq.{episode_id}",
                "source_name": f"eq.{source_name}",
                "language_type": f"eq.{language_type}",
            },
            {
                "episode_id": episode_id,
                "source_name": source_name,
                "episode_embed_id": episode.episode_embed_id,
                "language_type": language_type,
                "sub_url": url if language_type == "sub" else None,
                "dub_url": url if language_type == "dub" else None,
            },
        )

    return episode_id


def save_anime_with_episodes(anime: Anime, episodes: list[Episode]) -> int:
    anime_id = save_anime(anime)
    for episode in episodes:
        save_episode(anime_id, episode, anime.source)
    return anime_id
