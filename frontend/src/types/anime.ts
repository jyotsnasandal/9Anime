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
}

export interface PopularAnimeItem {
  popularity: number;
  anime: Anime;
}
export interface PopularAnimeResponse {
  data: PopularAnimeItem[];
  pagination: {
    limit: number;
    offset: number;
    count: number;
    hasMore: boolean;
  };
}
