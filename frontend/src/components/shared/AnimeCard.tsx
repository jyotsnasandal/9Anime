import { ClosedCaption, Mic, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type genreAnime from "../../types/genre";
import { getBadges } from "../../utils/animebadges";
import "./AnimCard.css";

export default function AnimeCard({
  title,
  poster,
  slug,
  aired_on,
  duration,
  is_sub,
  is_dub,
  rating,
  score,
}: genreAnime) {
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

          {(subCount !== null || dubCount !== null) && (
            <div className="anime-card__image-badges">
              {subCount !== null && (
                <span className="anime-card__badge anime-card__lang">
                  <ClosedCaption aria-hidden="true" />
                  {subCount}
                </span>
              )}
              {dubCount !== null && (
                <span className="anime-card__badge anime-card__lang anime-card__lang--dub">
                  <Mic aria-hidden="true" />
                  {dubCount}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="anime-card__content">
          <h4>{title}</h4>
          <div className="anime-card__metadata">
            {scoreText && (
              <span className="anime-card__score">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                {scoreText}
              </span>
            )}
            {details && <span className="anime-card__details">{details}</span>}
            {aired_on && (
              <span className="anime-card__badge anime-card__aired">
                {aired_on}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
