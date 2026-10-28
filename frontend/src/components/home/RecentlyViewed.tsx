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
        {recentlyViewList.map((anime, index) => (
          <a
            key={anime.id}
            href={`/anime/${anime.slug}`}
            className="anime-card-link"
          >
            <div className="anime-side-title">
              <span className="anime-title-vertical">{anime.title}</span>

              <span className="anime-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <div className="poster-wrapper">
              <img
                className="recently-poster"
                src={anime.poster}
                alt={anime.title}
                loading="lazy"
              />

              <div className="poster-shadow" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
