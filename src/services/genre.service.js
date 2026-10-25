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
  const { data, error } = await supabase
    .from("anime")
    .select("id, title,slug,poster,genres")
    .contains("genres", [genre])
    .order("title", { ascending: true })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data;
}
