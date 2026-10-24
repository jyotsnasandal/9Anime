import { API_ENDPOINTS } from "../config/api";
import type { AnimeDetailResponse } from "../types/anime";
import type { EpisodeResponse } from "../types/episodes";
import { apiGet } from "./ApiClient";

export function getAnimeDetail(slug: string): Promise<AnimeDetailResponse> {
  const endpoint = `${API_ENDPOINTS.detail.detail}` + `${slug}`;

  return apiGet<AnimeDetailResponse>(endpoint);
}

export function getEpisodes(
  slug: string,
  limit: number,
  offset: number,
): Promise<EpisodeResponse> {
  const endpoint =
    `${API_ENDPOINTS.detail.detail}` +
    `${slug}` +
    `/episodes?limit=${limit}&offset=${offset}`;

  return apiGet<EpisodeResponse>(endpoint);
}
