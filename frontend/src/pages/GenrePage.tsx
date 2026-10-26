import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import getGenreAnime from "../services/genreservice";
import AnimeCard from "../components/shared/AnimeCard";
import "./GenrePage.css";

export default function GenrePage() {
  const { genre } = useParams<{ genre: string }>();

  const {
    data: genredata,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["genre", genre],
    queryFn: () => getGenreAnime(genre!),
    enabled: !!genre,
  });

  if (isLoading)
    return <p className="genre-loading">Loading anime collection...</p>;
  if (error) return <p className="genre-error">Error loading genre data.</p>;

  return (
    <>
      <h3 className="genre-heading">Genre : {genre}</h3>
      <div className="anime-grid">
        {genredata?.data.map((item) => (
          <AnimeCard key={item.id} {...item} />
        ))}
      </div>
    </>
  );
}
