import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  Info,
  TrendingUp,
} from "lucide-react";
import "./Spotlight.css";

const API_URL = "http://127.0.0.1:3000/api/home/popular?limit=5&offset=0";

type SpotlightItem = {
  anime: {
    id: string | number;
    title: string;
    slug: string;
    background_image: string | null;
    description: string | null;
  };
  popularity: number;
};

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
  const [anime, setAnime] = useState<SpotlightItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    async function fetchSpotlight() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to load spotlight");
        }

        const result: { data?: SpotlightItem[] } = await response.json();
        if (!Array.isArray(result.data)) {
          throw new Error("Spotlight data is unavailable");
        }

        const items = result.data.slice(0, 5);
        if (items.length === 0) {
          throw new Error("No spotlight anime found");
        }
        setAnime(items);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load spotlight",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchSpotlight();
  }, []);

  useEffect(() => {
    if (anime.length === 0) return;

    const timer = setInterval(() => {
      setActiveIndex((activeIndex) => (activeIndex + 1) % anime.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [anime.length]);

  if (loading) {
    return (
      <section className="spotlight spotlight-state" aria-live="polite">
        <p>Loading spotlight...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="spotlight spotlight-state" role="alert">
        <p>{error}</p>
      </section>
    );
  }

  const current = anime[activeIndex];
  if (!current) return null;

  const previousAnime = () => {
    setActiveIndex((index) => (index === 0 ? anime.length - 1 : index - 1));
  };
  const nextAnime = () => {
    setActiveIndex((index) => (index === anime.length - 1 ? 0 : index + 1));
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
        aria-label={`Spotlight ${activeIndex + 1} of ${anime.length}`}
      >
        <p className="spotlight-rank">#{activeIndex + 1} Spotlight</p>
        <h1>{current.anime.title}</h1>
        <div className="spotlight-meta">
          <span>
            <TrendingUp size={15} aria-hidden="true" />
            Popularity {current.popularity}
          </span>
          <span className="spotlight-count">
            {activeIndex + 1} / {anime.length}
          </span>
        </div>
        {current.anime.description && (
          <p className="spotlight-description">
            {toPlainText(current.anime.description)}
          </p>
        )}
        <div className="spotlight-buttons">
          <a className="spotlight-watch-btn" href={animeUrl}>
            <CirclePlay size={17} aria-hidden="true" />
            Watch Now
          </a>
          <a className="spotlight-detail-btn" href={animeUrl}>
            <Info size={17} aria-hidden="true" />
            Details
            <ChevronRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      {anime.length > 1 && (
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
