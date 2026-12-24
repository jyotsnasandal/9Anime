import {
  ChevronLeft,
  ChevronRight,
  ClosedCaption,
  Flame,
  Mic,
  Star,
} from "lucide-react";
import "./TrendingNow.css";
import { getPopularAnime } from "../../services/homeservice";
import type { PopularAnimeItem } from "../../types/anime";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useRef } from "react";

export function TrendingNow() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: trendinganime = [] } = useQuery<PopularAnimeItem[]>({
    queryKey: ["popular-anime", 10, 0],
    queryFn: async () => {
      const response = await getPopularAnime(10, 0);
      return response.data;
    },
  });

  function scroll(direction: "left" | "right") {
    scrollRef.current?.scrollBy({
      left:
        (direction === "left" ? -1 : 1) *
        Math.max((scrollRef.current?.clientWidth ?? 0) * 0.8, 240),
      behavior: "smooth",
    });
  }

  return (
    <div className="trending-wrapper">
      <div className="headline">
        <Flame className="flame" />
        <h2>Trending now</h2>
      </div>
      <div className="trending-carousel">
        <div className="card-row" ref={scrollRef}>
          {trendinganime.map((item, index) => (
            <TrendingCard key={item.id} anime={item} rank={index + 1} />
          ))}
        </div>
        {trendinganime.length > 1 && (
          <div
            className="trending-scroll-controls"
            aria-label="Trending anime controls"
          >
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll trending anime left"
              title="Scroll left"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll trending anime right"
              title="Scroll right"
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function TrendingCard({
  anime,
  rank,
}: {
  anime: PopularAnimeItem;
  rank: number;
}) {
  return (
    <Link className="trending-card-link" to={`/anime/` + `${anime.slug}`}>
      <div className="trending-card">
        <div className="poster">
          <div className="badge-row">
            <div className="sub">
              <ClosedCaption className="closecaption" />
              {anime.is_sub}
            </div>
            <div className="dub">
              <Mic className="mic" />
              {anime.is_dub}
            </div>
          </div>
          <div className="ranking">
            {String(rank).padStart(2, "0")} <span>.</span>
          </div>
          <img src={anime.poster}></img>
        </div>
        <div className="title-metadata">
          <div className="title">{anime.title}</div>
          <div className="metadata-row">
            <div className="score">
              <Star size={14} fill="currentColor" aria-hidden="true" />
              {anime.score}
            </div>
            <div className="duration">{anime.duration}</div>
            <div className="released">{anime.rating}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
