export interface Episodes {
  id: number;
  episode_number: number;
  title: string;
}
export interface EpisodeResponse {
  data: {
    episodes: Episodes[];
  };
}

export interface EpisodeSource {
  id: number;
  episode_id: number;
  source_name: string;
  episode_embed_id: string;
  language_type: "sub" | "dub";
  sub_url: string | null;
  dub_url: string | null;
}

export interface EpisodeSourceResponse {
  data: EpisodeSource[];
}
