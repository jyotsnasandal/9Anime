import type genreAnime from "./genre";

export interface Anime {
  id: number;
  source_id: string;
  source: string;
  title: string;
  slug: string;
  description: string | null;
  aired_on: string | null;
  poster: string;
  status: string | null;
  background_image: string | null;
  genres: string[];
  studios: string[];
  duration?: string | null;
  is_sub?: number | null;
  is_dub?: number | null;
  rating?: string | null;
  score?: number | null;
}

export interface StudioAnimeResponse {
  data: genreAnime[];
}

export interface allAnimeResponse {
  data: genreAnime[];
}
export type PopularAnimeItem = Pick<
  Anime,
  | "id"
  | "title"
  | "slug"
  | "poster"
  | "background_image"
  | "description"
  | "duration"
  | "is_sub"
  | "is_dub"
  | "rating"
> & { score: number };
export interface PopularAnimeResponse {
  data: PopularAnimeItem[];
  pagination: {
    limit: number;
    offset: number;
    count: number;
    hasMore: boolean;
  };
}

export interface AnimeDetailStruct {
  id: number;
  title: string;
  slug: string;
  description: string | null;

  poster: string;
  aired_on: string;
  background_image: string | null;
  studios: string[];
  genres: string[];

  episode_count: number;

  duration?: string | null;
  is_sub?: number | null;
  is_dub?: number | null;
  rating?: string | null;
  score?: number | null;
}
export interface AnimeDetailResponse {
  data: AnimeDetailStruct;
}