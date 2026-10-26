import { Link } from "react-router-dom";
import type { genreAnime } from "../../types/genre";
import "./AnimCard.css";

export default function AnimeCard({
  title,
  poster,
  slug,
  aired_on,
  status,
  episode_count,
}: genreAnime) {
  return (
    <Link to={`/anime/${slug}`} className="anime-card-link">
      <article className="anime-card">
        <div className="anime-card__image-wrap">
          <img src={poster} alt={title} />

          <div className="anime-card__overlay">
            <span className="anime-card__badge anime-card__episodes">
              EP {episode_count}
            </span>
          </div>
        </div>

        <div className="anime-card__content">
          <h4>{title}</h4>
          {aired_on && (
            <span className="anime-card__badge anime-card__aired">
              {aired_on}
            </span>
          )}
          <div className="anime-card__status">
            <span>{status}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
