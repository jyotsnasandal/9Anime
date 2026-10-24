export interface Episodes {
  id: number;
  episode_number: number;
  title: string;
}
export interface EpisodeResponse {
  data: Episodes[];
}
