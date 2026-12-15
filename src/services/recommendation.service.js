import { supabase } from "../config/supabase.js";

const PAGE_SIZE = 1000;
const MAX_RECOMMENDATIONS = 20;

async function getCandidates(anime) {
  const candidates = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("anime")
      .select("id, title, slug, poster, genres, aired_on, status, duration, is_sub, is_dub, rating, score")
      .overlaps("genres", anime.genres)
      .neq("id", anime.id)
      .order("id")
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw error;
    candidates.push(...data);

    if (data.length < PAGE_SIZE) return candidates;
  }
}

// shared genres / all genres of both titles
function similarity(genres, other) {
  const shared = other.filter((genre) => genres.includes(genre)).length;
  return shared / (genres.length + other.length - shared);
}

async function addEpisodeCount(anime) {
  const { count, error } = await supabase
    .from("episodes")
    .select("id", { count: "exact", head: true })
    .eq("anime_id", anime.id);

  if (error) throw error;

  return { ...anime, episode_count: count ?? 0 };
}

export async function getRecommendations(slug, limit = MAX_RECOMMENDATIONS) {
  const { data: anime, error } = await supabase
    .from("anime")
    .select("id, genres")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!anime) return null;
  if (!anime.genres?.length) return [];

  const candidates = await getCandidates(anime);

  const top = candidates
    .map((item) => ({ item, score: similarity(anime.genres, item.genres) }))
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, Math.min(limit, MAX_RECOMMENDATIONS))
    .map(({ item }) => item);

  return Promise.all(top.map(addEpisodeCount));
}
