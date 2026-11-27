import { API_ENDPOINTS } from "../config/api";
import type {
  allAnimeResponse,
  PopularAnimeResponse,
  Anime,
} from "../types/anime";
import type { genreResponse } from "../types/genre";
import type { RecentlyAddedResponse } from "../types/recentlyadded";
import type { SearchResponse } from "../types/search";
import { apiGet } from "./ApiClient";

export function getPopularAnime(
  limit = 5,
  offset = 0,
): Promise<PopularAnimeResponse> {
  const endpoint =
    `${API_ENDPOINTS.home.popular}` + `?limit=${limit}&offset=${offset}`;

  return apiGet<PopularAnimeResponse>(endpoint);
}

export function SearchAnime(q: string): Promise<SearchResponse> {
  const endpoint = `${API_ENDPOINTS.search.anime}` + `?q=${q.trim()}`;
  return apiGet<SearchResponse>(endpoint);
}

export function getRecentlyAdded(
  limit = 10,
  offset = 0,
): Promise<RecentlyAddedResponse> {
  const endpoint = `${API_ENDPOINTS.home.recentlyadded}?limit=${limit}&offset=${offset}`;

  return apiGet<RecentlyAddedResponse>(endpoint);
}

export function getAllGenre(): Promise<genreResponse> {
  const endpoint = `${API_ENDPOINTS.genre.genres}`;
  return apiGet<genreResponse>(endpoint);
}

export function getAllAnime(limit = 10, offset = 0): Promise<allAnimeResponse> {
  const endpoint = `${API_ENDPOINTS.home.allanime}?limit=${limit}&offset=${offset}`;

  return apiGet<allAnimeResponse>(endpoint);
}

export function getRandomAnime(): Promise<Anime[]> {
  const endpoint = `${API_ENDPOINTS.home.random}`;
  return apiGet<Anime[]>(endpoint);
}
