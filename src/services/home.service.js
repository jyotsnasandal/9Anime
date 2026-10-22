import { supabase } from "../config/supabase.js";

export async function getTopAnime(limit = 20) {
  const { data, error } = await supabase
    .from("anime_popularity")
    .select(
      `
      popularity,
      anime:anime!anime_popularity_anime_id_fkey (
        id,
        title,
        slug,
        poster,
        description
      )
    `,
    )
    .order("popularity", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return data;
}
