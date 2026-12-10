import { Link } from "react-router-dom";
import type genreAnime from "../../types/genre";
import "./AnimCard.css";

export default function AnimeCard({
  title,
  poster,
  slug,
  description,
  aired_on,
  status,
  episode_count,
  genre,
}: genreAnime) {
  const genres = Array.isArray(genre) ? genre : [];

  return (
    <Link to={`/anime/${slug}`} className="anime-card-link">
      <article className="anime-card">
        <div className="anime-card__image-wrap">
          <img src={poster} alt={title} />

          <span className="anime-card__badge anime-card__episodes">
            EP {episode_count}
          </span>
          {description && (
            <div className="anime-card__overlay">
              <p className="anime-card__description">{description}</p>
            </div>
          )}
        </div>

        <div className="anime-card__content">
          <h4>{title}</h4>
          <div className="anime-card__metadata">
            {aired_on && (
              <span className="anime-card__badge anime-card__aired">
                {aired_on}
              </span>
            )}
            <div className="anime-card__status">
              <span>{status}</span>
            </div>
          </div>
          {genres.length > 0 && (
            <div className="anime-card__genres" aria-label="Genres">
              {genres.slice(0, 2).map((item) => (
                <span key={item}>{item}</span>
              ))}
              {genres.length > 2 && (
                <span className="anime-card__genre-more">
                  +{genres.length - 2}
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
