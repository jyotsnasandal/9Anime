
from dataclasses import dataclass, field


def _integer_or_none(value: object) -> int | None:
    if value is None or value == "":
        return None
    return int(value)

def _float_or_none(value: object) -> float | None:
    if value is None or value == "":
        return None
    return float(value)


def _text_or_none(value: object) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return None if text in ("", "None") else text
@dataclass
class Anime:
    source_id: str
    source: str
    title: str
    slug: str
    year: int | None = None
    description: str | None = None
    aired_on: str | None = None
    poster: str | None = None
    status: str | None = None
    background_image: str | None = None
    genres: list[str] = field(default_factory=list)
    studios: list[str] = field(default_factory=list)
    rating: str | None = None
    is_dub: int | None = None
    is_sub: int | None = None
    duration: str | None = None
    score: float | None = None
    anime_type: str | None = None
    mal_id: int | None = None
    ani_id: int | None = None
    s_id: int | None = None

    @classmethod
    def from_api(cls, data: dict, source: str) -> "Anime":
        terms = data.get("terms_by_type") or {}
        anime_types = terms.get("type") or []
        if isinstance(anime_types, str):
            anime_types = [anime_types]

        return cls(
            source_id=str(data["id"]),
            source=source,
            year=data.get("year"),
            title=data["title"],
            slug=data["slug"],
            description=data.get("description"),
            aired_on=data.get("aired"),
            poster=data.get("poster"),
            status=data.get("status"),
            background_image=data.get("background_image"),
            genres=terms.get("genre") or [],
            studios=terms.get("studios") or [],
            rating=_text_or_none(data.get("rating")),
            is_dub=_integer_or_none(data.get("is_dub")),
            is_sub=_integer_or_none(data.get("is_sub")),
            duration=_text_or_none(data.get("duration")),
            score=_float_or_none(data.get("score")),
            anime_type=", ".join(str(item) for item in anime_types) or None,
            mal_id=_integer_or_none(data.get("mal_id")),
            ani_id=_integer_or_none(data.get("ani_id")),
            s_id=_integer_or_none(data.get("s_id")),
        )
