import type { Anime } from "./anime";

export interface RecentlyAddedResponse {
  data: Anime[];
  pagination: {
    limit: number;
    offset: number;
    count: number;
    hasMore: boolean;
  };
}
