import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  Info,
  TrendingUp,
} from "lucide-react";
import "./Spotlight.css";
import { getPopularAnime } from "../../services/homeservice";
import type { PopularAnimeItem } from "../../types/anime";
import { Link } from "react-router-dom";

function toPlainText(html: string) {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p\s*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export default function Spotlight() {
  const [activeIndex, setActiveIndex] = useState(0);

  const {
    data: animeList = [],
    isPending: loading,
    error,
  } = useQuery<PopularAnimeItem[]>({
    queryKey: ["popular-anime", 5, 0],
    queryFn: async () => {
      const response = await getPopularAnime(5, 0);
      return response.data;
    },
  });

  useEffect(() => {
    if (animeList.length === 0) return;

    const timer = setInterval(() => {
      setActiveIndex((activeIndex) => (activeIndex + 1) % animeList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [animeList.length]);

  if (loading) {
    return (
      <section
        className="spotlight spotlight-loading"
        aria-label="Anime spotlight"
        aria-busy="true"
      >
        <div className="spotlight-loading-content" aria-hidden="true">
          <span className="spotlight-skeleton spotlight-skeleton-eyebrow" />
          <span className="spotlight-skeleton spotlight-skeleton-title" />
          <span className="spotlight-skeleton spotlight-skeleton-meta" />
          <span className="spotlight-skeleton spotlight-skeleton-copy" />
          <span className="spotlight-skeleton spotlight-skeleton-copy spotlight-skeleton-copy-short" />
          <span className="spotlight-skeleton spotlight-skeleton-button" />
        </div>
        <span className="spotlight-loading-label" role="status">
          Loading spotlight...
        </span>
      </section>
    );
  }

  if (error) {
    return (
      <section className="spotlight spotlight-state" role="alert">
        <p>
          {error instanceof Error ? error.message : "Failed to load spotlight"}
        </p>
      </section>
    );
  }

  const current = animeList[activeIndex];
  if (!current) return null;

  const previousAnime = () => {
    setActiveIndex((index) => (index === 0 ? animeList.length - 1 : index - 1));
  };
  const nextAnime = () => {
    setActiveIndex((index) => (index === animeList.length - 1 ? 0 : index + 1));
  };
  const animeUrl = `/anime/${current.anime.slug}`;

  return (
    <section className="spotlight" aria-label="Anime spotlight">
      {current.anime.background_image && (
        <img
          key={`background-${current.anime.id}`}
          className="spotlight-background"
          src={current.anime.background_image}
          alt=""
        />
      )}
      <div className="spotlight-shade" />

      <div
        key={`content-${current.anime.id}`}
        className="spotlight-content"
        role="group"
        aria-label={`Spotlight ${activeIndex + 1} of ${animeList.length}`}
      >
        <p className="spotlight-rank">#{activeIndex + 1} Spotlight</p>
        <h1>{current.anime.title}</h1>
        <div className="spotlight-meta">
          <span>
            <TrendingUp size={15} aria-hidden="true" />
            Popularity {current.popularity}
          </span>
          <span className="spotlight-count">
            {activeIndex + 1} / {animeList.length}
          </span>
        </div>
        {current.anime.description && (
          <p className="spotlight-description">
            {toPlainText(current.anime.description)}
          </p>
        )}
        <div className="spotlight-buttons">
          <Link
            className="spotlight-watch-btn"
            to={`${animeUrl}/episodes`}
            aria-label={`View ${current.anime.title}`}
          >
            <CirclePlay size={17} aria-hidden="true" />
            Watch Now
          </Link>
          <Link
            className="spotlight-detail-btn"
            to={animeUrl}
            aria-label={`View ${current.anime.title}`}
          >
            <Info size={17} aria-hidden="true" />
            Details
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {animeList.length > 1 && (
        <div className="spotlight-controls" aria-label="Spotlight controls">
          <button
            type="button"
            onClick={nextAnime}
            aria-label="Next spotlight"
            title="Next spotlight"
          >
            <ChevronRight size={22} />
          </button>
          <button
            type="button"
            onClick={previousAnime}
            aria-label="Previous spotlight"
            title="Previous spotlight"
          >
            <ChevronLeft size={22} />
          </button>
        </div>
      )}
    </section>
  );
}
