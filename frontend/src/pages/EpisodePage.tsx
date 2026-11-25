import { useEffect, useMemo, useState, type UIEvent } from "react";
import type { ReactNode } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { PlayCircle, Search } from "lucide-react";
import { getAnimeDetail, getEpisodes } from "../services/detailservice";
import "./EpisodePage.css";

interface EpisodePageProps {
  player?: ReactNode;
}

export default function EpisodePage({ player }: EpisodePageProps) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const limit = 50;
  const searchTerm = search.trim();
  const episodeNumberSearch = searchTerm.match(/^(?:ep(?:isode)?\s*)?(\d+)$/i);
  const targetEpisodeNumber = episodeNumberSearch
    ? Number(episodeNumberSearch[1])
    : null;

  function handleEpisodeClick(episodeId: number) {
    navigate(`/anime/${slug}/episodes/${episodeId}`);
  }

  const { data: anime } = useQuery({
    queryKey: ["anime", slug],
    queryFn: async () => {
      const response = await getAnimeDetail(slug!);
      return response.data;
    },
    enabled: Boolean(slug),
  });

  const {
    data: episodePages,
    isPending: episodesLoading,
    isError: episodesError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: ["episodes", slug, limit],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const response = await getEpisodes(slug!, limit, pageParam);
      return response.data.episodes;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === limit ? allPages.length * limit : undefined,
    enabled: Boolean(slug),
  });

  const episodes = useMemo(
    () => episodePages?.pages.flat() ?? [],
    [episodePages],
  );
  const filteredEpisodes = episodes.filter((episode) => {
    if (!searchTerm) return true;
    if (targetEpisodeNumber !== null) {
      return episode.episode_number === targetEpisodeNumber;
    }
    return (episode.title ?? "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
  });

  useEffect(() => {
    if (!searchTerm || !hasNextPage || isFetchingNextPage) return;

    const shouldLoadMore =
      targetEpisodeNumber !== null
        ? !episodes.some(
            (episode) => episode.episode_number === targetEpisodeNumber,
          )
        : searchTerm.length >= 2;

    if (shouldLoadMore) {
      void fetchNextPage();
    }
  }, [
    episodes,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    searchTerm,
    targetEpisodeNumber,
  ]);

  function handleEpisodeListScroll(event: UIEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const nearBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight < 80;

    if (nearBottom && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }

  return (
    <div className="episode-page">
      {anime?.background_image && (
        <div className="episode-page-backdrop" aria-hidden="true">
          <img src={anime.background_image} alt="" />
        </div>
      )}

      <aside className="episode-sidebar">
        <section className="episode-selector" aria-labelledby="episodes-title">
          <div className="episode-selector-heading">
            <div>
              <p className="episode-eyebrow">Watch</p>
              <h2 id="episodes-title">Episodes</h2>
            </div>
            {episodes.length > 0 && (
              <span className="episode-total">
                {anime?.episode_count ?? episodes.length}
              </span>
            )}
          </div>
          {episodes.length > 0 && (
            <p className="episode-loaded-count">
              {episodes.length} of {anime?.episode_count ?? episodes.length}{" "}
              loaded
            </p>
          )}

          <label className="episode-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search episodes..."
              aria-label="Search episodes"
            />
          </label>

          <div
            className="episode-list"
            onScroll={handleEpisodeListScroll}
            aria-live="polite"
          >
            {episodesLoading && (
              <p className="episode-list-state">Loading episodes...</p>
            )}
            {episodesError && (
              <p className="episode-list-state" role="alert">
                Failed to load episodes.
              </p>
            )}
            {!episodesLoading &&
              !episodesError &&
              filteredEpisodes.map((episode) => (
                <button
                  key={episode.id}
                  type="button"
                  onClick={() => handleEpisodeClick(episode.id)}
                  className="episode-card"
                >
                  <span className="episode-number">
                    EP {String(episode.episode_number).padStart(2, "0")}
                  </span>
                  <span className="episode-card-title">
                    {episode.title ?? "Untitled episode"}
                  </span>
                </button>
              ))}
            {!episodesLoading &&
              !episodesError &&
              filteredEpisodes.length === 0 && (
                <p className="episode-list-state">
                  {hasNextPage
                    ? "Searching more episodes..."
                    : "No matching episodes."}
                </p>
              )}
            {isFetchingNextPage && (
              <p className="episode-list-state">Loading more episodes...</p>
            )}
            {isFetchNextPageError && (
              <button
                type="button"
                className="episode-load-more"
                onClick={() => void fetchNextPage()}
              >
                Could not load more. Retry
              </button>
            )}
            {hasNextPage && !isFetchingNextPage && !isFetchNextPageError && (
              <button
                type="button"
                className="episode-load-more"
                onClick={() => void fetchNextPage()}
              >
                Load more episodes
              </button>
            )}
          </div>
        </section>
      </aside>

      <section
        className={`episode-feature${player ? " episode-feature--player" : ""}`}
        aria-label="Episode preview"
      >
        {player ? (
          player
        ) : (
          <>
            {anime?.background_image && (
              <img
                className="episode-feature-background"
                src={anime.background_image}
                alt=""
              />
            )}
            <div className="episode-feature-prompt">
              <PlayCircle size={54} strokeWidth={1.5} aria-hidden="true" />
              <h2>Play something</h2>
              <p>Choose an episode to start watching.</p>
            </div>
          </>
        )}
        <div className="episode-feature-shade" aria-hidden="true" />
      </section>

      <aside className="episode-details" aria-label="Anime details">
        {anime?.poster && (
          <img className="episode-details-poster" src={anime.poster} alt="" />
        )}
        <p className="episode-eyebrow">Anime details</p>
        <h1>{anime?.title ?? "Loading anime..."}</h1>
        {anime && (
          <p className="episode-details-count">
            {anime.episode_count}{" "}
            {anime.episode_count === 1 ? "episode" : "episodes"}
            {anime.aired_on && ` · ${anime.aired_on}`}
          </p>
        )}
        {anime?.genres.length ? (
          <ul className="episode-genres" aria-label="Genres">
            {anime.genres.map((genre) => (
              <li key={genre}>{genre}</li>
            ))}
          </ul>
        ) : null}
        <p className="episode-description">
          {anime?.description || "No description available."}
        </p>
      </aside>
    </div>
  );
}
