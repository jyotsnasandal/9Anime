import { supabase } from "../config/supabase.js";

export async function getAllGenre() {
  const { data, error } = await supabase.rpc("get_anime_genres");

  if (error) {
    console.error("Genre RPC error:", error);
    throw error;
  }

  return data;
  console.log(data);
}
export async function getGenreAnime(genre, limit = 20, offset = 0) {
  console.log("Genre received:", JSON.stringify(genre));
  const { data, error } = await supabase
    .from("anime")
       .select("id, title, slug, poster, genres, aired_on, status, duration, is_sub, is_dub, rating, score")
    .contains("genres", [genre])
    .order("title", { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) throw error;

  const animeWithCounts = await Promise.all(
    data.map(async (anime) => {
      const { count, error: countError } = await supabase
        .from("episodes")
        .select("id", { count: "exact", head: true })
        .eq("anime_id", anime.id);

      if (countError) throw countError;

      return {
        ...anime,
        episode_count: count ?? 0,
      };
    }),
  );

  return animeWithCounts;
}
