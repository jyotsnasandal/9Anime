
from dataclasses import dataclass
from typing import Optional


@dataclass
class Episode:
    source_id: str
    title: str
    jp_title: str
    number: float
    episode_embed_id: Optional[str]
    sub_url: Optional[str]
    dub_url: Optional[str]
    updated_at: Optional[str]

    @classmethod
    def from_api(cls, data: dict) -> "Episode":
        embed_urls = data.get("embed_url") or {}

        return cls(
            source_id=str(data["id"]),
            title=data["title"],
            jp_title=data.get("jp_title", ""),
            number=float(data["number"]),
            episode_embed_id=data.get("episode_embed_id"),
            sub_url=embed_urls.get("sub"),
            dub_url=embed_urls.get("dub"),
            updated_at=data.get("updated_at"),
        )
