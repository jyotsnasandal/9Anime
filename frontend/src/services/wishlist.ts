import type { Anime } from "../types/anime";
import { getLocalData, setLocalData } from "./localstorage";
const WISHLIST_STORAGE_KEY = "user_wishlist";

export function addToWishlist(anime: Anime) {
  const wishlistAnime = getLocalData<Anime[]>(WISHLIST_STORAGE_KEY, []);

  const filtered = wishlistAnime.filter((item) => item.id != anime.id);

  const updated = [anime, ...filtered].slice(0, 30);
  setLocalData(WISHLIST_STORAGE_KEY, updated);
}

export function getWishlist(): Anime[] {
  return getLocalData<Anime[]>(WISHLIST_STORAGE_KEY, []);
}
