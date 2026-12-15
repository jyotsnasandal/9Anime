import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getRecentlyAdded } from "../../services/homeservice";
import "./RecentlyAdded.css";
import { Link } from "react-router-dom";
import type { Anime } from "../../types/anime";
import { getBadges } from "../../utils/animebadges";

export default function RecentlyAdded() {
  const recentlyAddedRef = useRef<HTMLDivElement>(null);

  const {
    data: recentlyAdded = [],
    isPending: loading,
    error,
  } = useQuery<Anime[]>({
    queryKey: ["recently-added", 10, 0],
    queryFn: async () => {
      const response = await getRecentlyAdded(10, 0);
      return response.data;
    },
  });

  const scrollRecentlyAdded = (direction: -1 | 1) => {
    const shelf = recentlyAddedRef.current;
    if (!shelf) return;

    shelf.scrollBy({
      left: direction * Math.max(shelf.clientWidth * 0.8, 240),
      behavior: "smooth",
    });
  };

  if (loading) {
    return (
      <section
        className="recentlyAddedSection recentlyAddedLoading"
        aria-busy="true"
      >
        <h2 className="recentlyAddedTitle">Recently Added</h2>
        <div className="recentlyAddedWrapper" aria-hidden="true">
          <div className="recentlyAdded recentlyAddedSkeletonList">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="recentlyAddedSkeletonCard" key={index}>
                <div className="recentlyAddedSkeletonSide">
                  <span className="recentlyAddedSkeleton recentlyAddedSkeletonSideTitle" />
                  <span className="recentlyAddedSkeleton recentlyAddedSkeletonRank" />
                </div>
                <span className="recentlyAddedSkeleton recentlyAddedSkeletonPoster" />
              </div>
            ))}
          </div>
        </div>
        <span className="recentlyAddedLoadingLabel" role="status">
          Loading recently added anime...
        </span>
      </section>
    );
  }

  if (error) {
    return (
      <p className="recentlyAdded-State">
        {error instanceof Error
          ? error.message
          : "Failed to Featch RecentlyAdded"}
      </p>
    );
  }

  return (
    <section className="recentlyAddedSection">
      <h2 className="recentlyAddedTitle">
        <span className="hashtags">##</span>
        <span>Recently Added</span>
      </h2>

      <div className="recentlyAddedCarousel">
        <div
          className="recentlyAddedWrapper"
          ref={recentlyAddedRef}
          aria-label="Recently added anime"
          tabIndex={0}
        >
          <div className="recentlyAdded">
            {recentlyAdded.map((anime, index) => {
              const { subCount, dubCount, scoreText, details } =
                getBadges(anime);

              return (
                <article key={anime.id} className="recentlyAdded-Card">
                  <div className="animeSideInfo">
                    <span className="animeSideTitle">{anime.title}</span>

                    <span className="animeRank">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <Link
                    to={`/anime/${anime.slug}`}
                    className="animeLink"
                    aria-label={`View ${anime.title}`}
                  >
                    <div className="posterwrapper">
                      <img
                        src={anime.poster}
                        alt={anime.title}
                        loading="lazy"
                      />

                      {(subCount !== null || dubCount !== null) && (
                        <div className="recentlyAddedLangs">
                          {subCount !== null && (
                            <span className="recentlyAddedBadge">
                              SUB {subCount}
                            </span>
                          )}
                          {dubCount !== null && (
                            <span className="recentlyAddedBadge recentlyAddedBadge--dub">
                              DUB {dubCount}
                            </span>
                          )}
                        </div>
                      )}
                      {scoreText && (
                        <span className="recentlyAddedBadge recentlyAddedScore">
                          ★ {scoreText}
                        </span>
                      )}
                      {details && (
                        <span className="recentlyAddedBadge recentlyAddedDetails">
                          {details}
                        </span>
                      )}

                      <div className="animeOverlay">
                        <p>{anime.description || "No description available."}</p>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
        {recentlyAdded.length > 1 && (
          <div
            className="recentlyAddedControls"
            aria-label="Recently added controls"
          >
            <button
              type="button"
              onClick={() => scrollRecentlyAdded(-1)}
              aria-label="Scroll recently added left"
              title="Scroll left"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollRecentlyAdded(1)}
              aria-label="Scroll recently added right"
              title="Scroll right"
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}