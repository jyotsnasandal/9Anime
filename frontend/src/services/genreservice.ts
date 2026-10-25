import { API_ENDPOINTS } from "../config/api";
import type { genreAnimeResponse } from "../types/genre";
import { apiGet } from "./ApiClient";

export default function getGenreAnime(
  genre: string,
): Promise<genreAnimeResponse> {
  const endpoint = `${API_ENDPOINTS.genre.genre}${genre}`;
  return apiGet<genreAnimeResponse>(endpoint);
}
