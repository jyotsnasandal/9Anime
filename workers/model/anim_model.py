
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Anime:
    source_id: str
    source: str
    title: str
    slug: str
    year: Optional[int] = None
    description: Optional[str] = None
    aired_on: Optional[str] = None
    poster: Optional[str] = None
    status: Optional[str] = None
    background_image: Optional[str] = None
    genres: list[str] = field(default_factory=list)
    studios: list[str] = field(default_factory=list)

    @classmethod
    def from_api(cls, data: dict,source:str) -> "Anime":
        terms = data.get("terms_by_type") or {}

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
        )
