import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import getGenreAnime from "../services/genreservice";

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

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading genre data.</p>;

  return <pre>{JSON.stringify(genredata, null, 2)}</pre>;
}
