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
  genre: string[];
  aired_on: string;
  status: string;
  episode_count: number;
}
export interface genreAnimeResponse {
  data: genreAnime[];
}
