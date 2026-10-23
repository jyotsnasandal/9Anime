import { API_ENDPOINTS } from "../config/api";
import type { AnimeDetailResponse } from "../types/anime";
import { apiGet } from "./ApiClient";

export function getAnimeDetail(slug: string): Promise<AnimeDetailResponse> {
  const endpoint = `${API_ENDPOINTS.detail.detail}` + `${slug}`;

  return apiGet<AnimeDetailResponse>(endpoint);
}
