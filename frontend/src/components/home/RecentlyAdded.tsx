import { useEffect, useState } from "react";
import { getRecentlyAdded } from "../../services/homeservice";
import type { Anime } from "../../types/anime";
import "./RecentlyAdded.css";

export default function RecentlyAdded() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentlyAdded, setRecentlyAdded] = useState<Anime[]>([]);

  useEffect(() => {
    async function fetchRecentlyAdded() {
      try {
        const response = await getRecentlyAdded(10, 0);
        setRecentlyAdded(response.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch recently added",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchRecentlyAdded();
  }, []);

  if (loading) {
    return <p className="recentlyAdded-State">Loading anime...</p>;
  }

  if (error) {
    return <p className="recentlyAdded-State">{error}</p>;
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

              <a
                href={`/anime/${anime.slug}`}
                className="animeLink"
                aria-label={`View ${anime.title}`}
              >
                <div className="posterwrapper">
                  <img src={anime.poster} alt={anime.title} loading="lazy" />

                  <div className="animeOverlay">
                    <p>{anime.description || "No description available."}</p>
                  </div>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
