import { API_BASE_URL } from "../config/api";

export async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error :${response.status}`);
  }
  return response.json() as Promise<T>;
}

