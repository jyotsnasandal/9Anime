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
        genres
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
