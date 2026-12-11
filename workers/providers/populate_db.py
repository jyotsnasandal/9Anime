import os
import sys
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

WORKERS_DIRECTORY = Path(__file__).resolve().parents[1]
load_dotenv(WORKERS_DIRECTORY / "providers" / ".env")
load_dotenv(WORKERS_DIRECTORY / ".env")
load_dotenv(WORKERS_DIRECTORY.parent / ".env")

ANIKOTO_BASE_URL = os.getenv("ANIKOTO_BASE_URL") or "https://anikotoapi.site"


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
                    f"{ANIKOTO_BASE_URL.rstrip('/')}/series/{source_id}"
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
    populate_db()