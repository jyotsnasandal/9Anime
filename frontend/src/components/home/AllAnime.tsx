import { useInfiniteQuery } from "@tanstack/react-query";
import { getAllAnime } from "../../services/homeservice";
import Animecard from "../shared/AnimeCard";
import "./AllAnime.css";
import { Clapperboard } from "lucide-react";

const LIMIT = 20;

export default function AllAnime() {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["allAnime"],

    queryFn: ({ pageParam }) => getAllAnime(LIMIT, pageParam),

    initialPageParam: 0,

    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < LIMIT) {
        return undefined;
      }

      return allPages.length * LIMIT;
    },
  });

  if (isLoading) {
    return <p className="anime-loading">Loading anime collection...</p>;
  }

  if (error) {
    return <p className="anime-error">Error loading anime data.</p>;
  }

  return (
    <>
      <div className="anime-grid-wrapper">
        <div className="anime-heading">
          <Clapperboard size={22} className="clipboard" />
          <h2>Anime A-Z</h2>
        </div>
        <div className="anime-grid">
          {data?.pages.flatMap((page) =>
            page.data.map((item) => <Animecard key={item.id} {...item} />),
          )}
        </div>

        {hasNextPage && (
          <button
            className="load-more-btn"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading..." : "Load More"}
          </button>
        )}
      </div>
    </>
  );
}
