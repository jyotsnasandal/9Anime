import { Link } from "react-router-dom";
import type genreAnime from "../../types/genre";
import { getBadges } from "../../utils/animebadges";
import "./AnimCard.css";

export default function AnimeCard({
  title,
  poster,
  slug,
  description,
  aired_on,
  status,
  genre,
  genres: genresProp,
  duration,
  is_sub,
  is_dub,
  rating,
  score,
}: genreAnime) {
  const genres = Array.isArray(genresProp)
    ? genresProp
    : Array.isArray(genre)
      ? genre
      : [];
  const { subCount, dubCount, scoreText, details } = getBadges({
    duration,
    is_sub,
    is_dub,
    rating,
    score,
  });

  return (
    <Link to={`/anime/${slug}`} className="anime-card-link">
      <article className="anime-card">
        <div className="anime-card__image-wrap">
          <img src={poster} alt={title} />

          {scoreText && (
            <span className="anime-card__badge anime-card__score">
              ★ {scoreText}
            </span>
          )}
          {(subCount !== null || dubCount !== null) && (
            <div className="anime-card__image-badges">
              {subCount !== null && (
                <span className="anime-card__badge anime-card__lang">
                  SUB {subCount}
                </span>
              )}
              {dubCount !== null && (
                <span className="anime-card__badge anime-card__lang anime-card__lang--dub">
                  DUB {dubCount}
                </span>
              )}
            </div>
          )}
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
            {status && (
              <div className="anime-card__status">
                <span>{status}</span>
              </div>
            )}
            {details && (
              <span className="anime-card__details">{details}</span>
            )}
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