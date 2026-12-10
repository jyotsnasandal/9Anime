import { useState } from "react";
import {
  type AnimeHistory,
  getRecentlyViewed,
} from "../../services/recentlyViewedService";
import "./RecentlyViewed.css";

export default function RecentlyViewedSection() {
  const [recentlyViewList] = useState<AnimeHistory[]>(() =>
    getRecentlyViewed(),
  );

  if (recentlyViewList.length === 0) return null;

  return (
    <section className="recently-viewed">
      <h2>Jump Back To</h2>

      <div className="anime-grid">
        {recentlyViewList.map((anime) => (
          <a
            key={anime.id}
            href={`/anime/${anime.slug}`}
            className="recently-viewed-card"
            aria-label={`Continue watching ${anime.title}`}
          >
            <div className="poster-wrapper">
              <img
                className="recently-poster"
                src={anime.poster}
                alt=""
                loading="lazy"
              />

              <div className="poster-shadow" aria-hidden="true" />
              <div className="recently-viewed-caption">
                <span>{anime.title}</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
