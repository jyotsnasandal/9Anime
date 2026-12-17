import { supabase } from "../config/supabase.js";

export async function getAnimeBySlug(slug) {
  const { data, error } = await supabase
    .from("anime")
    .select(
      `
        id,
        title,
        slug,
        description,
        poster,
        aired_on,
        studios,
        background_image,
        genres,
        duration,
        is_sub,
        is_dub,
        rating,
        score
      `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const { count, error: countError } = await supabase
    .from("episodes")
    .select("id", { count: "exact", head: true })
    .eq("anime_id", data.id);

  if (countError) throw countError;

  return {
    ...data,
    episode_count: count,
  };
}
export async function getEpisodes(slug, limit = 10, offset = 0) {
  // 1. Find the anime
  const { data: anime, error: animeError } = await supabase
    .from("anime")
    .select("id")
    .eq("slug", slug)
    .single();

  if (animeError) throw animeError;

  // 2. Fetch episodes for that anime
  const { data: episodes, error: episodesError } = await supabase
    .from("episodes")
    .select("id, episode_number, title")
    .eq("anime_id", anime.id)
    .order("episode_number", { ascending: true })
    .range(offset, offset + limit - 1);

  if (episodesError) throw episodesError;

  return { episodes };
}

export async function getEpisodeSources(epnumber) {
  const { data, error: episodeError } = await supabase
    .from("episode_sources")
    .select("*")
    .eq("episode_id", epnumber);

  return data;
}
