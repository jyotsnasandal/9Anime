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
