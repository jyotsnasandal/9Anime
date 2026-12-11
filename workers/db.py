import os
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv
from model.anim_model import Anime
from model.episode_model import Episode

WORKERS_DIRECTORY = Path(__file__).resolve().parent
load_dotenv(WORKERS_DIRECTORY / ".env")
load_dotenv(WORKERS_DIRECTORY / "providers" / ".env")
load_dotenv(WORKERS_DIRECTORY.parent / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_API_KEY = (
    os.getenv("SUPABASE_SECRET_KEY")
    or os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    or os.getenv("SUPABASE_PUBLISHABLE_KEY")
)

if not SUPABASE_URL or not SUPABASE_API_KEY:
    raise ValueError(
        "SUPABASE_URL and a Supabase API key "
        "(SUPABASE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, or "
        "SUPABASE_PUBLISHABLE_KEY) must be set in an .env file"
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
            "apikey": SUPABASE_API_KEY,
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


def get_anime_source_records() -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    page_size = 1000
    offset = 0

    while True:
        page = _request(
            "GET",
            "anime",
            params={
                "select": "id,source_id",
                "limit": str(page_size),
                "offset": str(offset),
                "order": "id.asc",
            },
        )
        records.extend(page)
        if len(page) < page_size:
            return records
        offset += page_size


def update_anime_metadata(anime_id: int, metadata: dict[str, Any]) -> None:
    selected_fields = ",".join(metadata)
    updated = _request(
        "PATCH",
        "anime",
        params={"id": f"eq.{anime_id}", "select": selected_fields},
        payload=metadata,
    )
    if not updated:
        updated = _request(
            "GET",
            "anime",
            params={
                "id": f"eq.{anime_id}",
                "select": selected_fields,
            },
        )
    if not updated:
        raise RuntimeError(
            f"Could not read anime row {anime_id} after updating its metadata"
        )

    mismatched_fields = [
        field
        for field, expected_value in metadata.items()
        if updated[0].get(field) != expected_value
    ]
    if mismatched_fields:
        raise RuntimeError(
            f"Metadata update was not persisted for anime row {anime_id}; "
            f"fields not matching: {', '.join(mismatched_fields)}"
        )


def save_anime(anime: Anime) -> int:
    payload: dict[str, Any] = {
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
    }
    metadata = {
        "rating": anime.rating,
        "is_dub": anime.is_dub,
        "is_sub": anime.is_sub,
        "duration": anime.duration,
        "score": anime.score,
        "type": anime.anime_type,
        "mal_id": anime.mal_id,
        "ani_id": anime.ani_id,
        "s_id": anime.s_id,
    }
    payload.update(
        {field: value for field, value in metadata.items() if value is not None}
    )

    return _save_row(
        "anime",
        {
            "source_id": f"eq.{anime.source_id}",
            "source": f"eq.{anime.source}",
        },
        payload,
    )


def get_last_episode_number(anime_id: int) -> float | None:
    latest = _request(
        "GET",
        "episodes",
        params={
            "anime_id": f"eq.{anime_id}",
            "select": "episode_number",
            "order": "episode_number.desc",
            "limit": "1",
        },
    )
    if not latest:
        return None
    return float(latest[0]["episode_number"])


def save_episode(anime_id: int, episode: Episode, source_name: str) -> int:
    episode_label = (
        f"episode {episode.number:g} - {episode.title} "
        f"(source ID: {episode.source_id})"
    )
    print(f"Checking database for {episode_label}...", flush=True)
    lookup = {
        "anime_id": f"eq.{anime_id}",
        "episode_number": f"eq.{episode.number:g}",
    }
    existing = _request(
        "GET",
        "episodes",
        params={**lookup, "select": "id"},
    )
    if existing:
        episode_id = existing[0]["id"]
        print(
            f"Episode {episode.number:g} for anime {anime_id} already exists; "
            f"skipping {episode_label}.",
            flush=True,
        )
        return episode_id

    print(f"Pushing {episode_label} to the database...", flush=True)
    inserted = _request(
        "POST",
        "episodes",
        payload={
            "anime_id": anime_id,
            "source_episode_id": episode.source_id,
            "episode_number": episode.number,
            "title": episode.title,
            "jp_title": episode.jp_title,
            "updated_at": episode.updated_at,
        },
    )
    if not inserted:
        raise RuntimeError(
            f"Supabase did not return the inserted episodes row "
            f"for source episode {episode.source_id}"
        )
    episode_id = inserted[0]["id"]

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

    print(f"Finished pushing {episode_label}.", flush=True)
    return episode_id


def save_anime_with_episodes(anime: Anime, episodes: list[Episode]) -> int:
    anime_id = save_anime(anime)
    last_episode_number = get_last_episode_number(anime_id)
    if last_episode_number is not None:
        print(
            f"Anime {anime.title} is saved through episode "
            f"{last_episode_number:g}; resuming with later episodes.",
            flush=True,
        )

    for episode in sorted(episodes, key=lambda item: item.number):
        if last_episode_number is not None and episode.number <= last_episode_number:
            print(
                f"Skipping episode {episode.number:g} - {episode.title}; "
                f"anime is already saved through episode "
                f"{last_episode_number:g}.",
                flush=True,
            )
            continue
        save_episode(anime_id, episode, anime.source)
    return anime_id
