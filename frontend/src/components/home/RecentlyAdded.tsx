import { useQuery } from "@tanstack/react-query";
import { getRecentlyAdded } from "../../services/homeservice";
import "./RecentlyAdded.css";
import { Link } from "react-router-dom";
import type { Anime } from "../../types/anime";

export default function RecentlyAdded() {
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

  if (loading) {
    return <p className="recentlyAdded-State">Loading anime...</p>;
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
      <h2 className="recentlyAddedTitle">Recently Added</h2>

      <div className="recentlyAddedWrapper">
        <div className="recentlyAdded">
          {recentlyAdded.map((anime, index) => (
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
                  <img src={anime.poster} alt={anime.title} loading="lazy" />

                  <div className="animeOverlay">
                    <p>{anime.description || "No description available."}</p>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
