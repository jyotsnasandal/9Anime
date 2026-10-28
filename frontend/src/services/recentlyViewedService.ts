import { getLocalData, setLocalData } from "./localstorage";

export interface AnimeHistory {
  id: number;
  title: string;
  slug: string;
  poster: string;
}

const KEY = "recentlyViewed";
export function setRecentlyViewed(anime: AnimeHistory) {
  const recent = getLocalData<AnimeHistory[]>(KEY, []);

  //Remove Duplicates
  const filtered = recent.filter((item) => item.id !== anime.id);

  const updated = [anime, ...filtered].slice(0, 20);
  setLocalData(KEY, updated);
}

export function getRecentlyViewed(): AnimeHistory[] {
  return getLocalData<AnimeHistory[]>(KEY, []);
}
