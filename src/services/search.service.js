import { supabase } from "../config/supabase.js";
export async function search(q) {
  const { data, error } = await supabase
    .from("anime")
    .select("*")
    .ilike("title", `%${q}%`)
    .limit(10);
  if (error) {
    throw error;
  }
  return data;
}
