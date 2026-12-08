import { API_ENDPOINTS } from "../config/api";
import { apiGet } from "./ApiClient";
import type { allAnimeResponse } from "../types/anime.ts";

export function getRecommendation(slug:string){

  const endpoint = `${API_ENDPOINTS.recommendation.recommendation}`+`${slug}`;
return apiGet<allAnimeResponse>(endpoint);
}  
