export interface genre {
  genre: string;
}
export interface genreResponse {
  data: genre[];
}

export default interface genreAnime {
  id: number;
  title: string;
  slug: string;
  poster: string;
  description?: string | null;
  genre?: string[];
  genres?: string[];
  aired_on: string;
  status: string;
  episode_count: number;
  duration?: string | null;
  is_sub?: number | null;
  is_dub?: number | null;
  rating?: string | null;
  score?: number | null;
}
export interface genreAnimeResponse {
  data: genreAnime[];
}