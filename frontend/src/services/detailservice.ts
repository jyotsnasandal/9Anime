import { API_ENDPOINTS } from "../config/api";
import type { AnimeDetailResponse } from "../types/anime";
import type { EpisodeSourceResponse, EpisodeResponse } from "../types/episodes";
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

export function getSource(episodeId: number): Promise<EpisodeSourceResponse> {
  const endpoint = `${API_ENDPOINTS.episodes.episode}${episodeId}`;
  return apiGet<EpisodeSourceResponse>(endpoint);
}
