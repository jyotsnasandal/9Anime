import { API_ENDPOINTS } from "../config/api";
import type { StudioAnimeResponse } from "../types/anime";
import { apiGet } from "./ApiClient";

export function getStudioAnime(studio:string):Promise<StudioAnimeResponse> {
const endpoint = `${API_ENDPOINTS.studio.studios}${encodeURIComponent(studio)}`;
return apiGet<StudioAnimeResponse>(endpoint);

}