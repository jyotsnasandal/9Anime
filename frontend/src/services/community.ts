import { API_ENDPOINTS } from "../config/api";
import type { communitytags } from "../types/community";
import { apiGet } from "./ApiClient";

export function getCommunityTags():Promise<communitytags[]>{
    const endpoint = `${API_ENDPOINTS.community.tags}`;
    return apiGet<communitytags[]>(endpoint);
    }