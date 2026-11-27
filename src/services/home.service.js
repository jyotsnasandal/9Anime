import { da } from "zod/locales";
import { supabase } from "../config/supabase.js";

export async function getTopAnime(limit = 20, offset = 0) {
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
        background_image,
        description
      )
    `,
    )
    .order("popularity", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw error;
  }

  return data;
}

export async function getRecentlyAdded(limit = 10, offset = 0) {
  const { data, error } = await supabase
    .from("anime")
    .select("*")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.log(error);
    throw error;
  }
  return data;
}

export async function getAllAnime(limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from("anime")
    .select("*")
    .order("created_at", { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) {
    console.log(error);
    throw error;
  }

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

export async function randomAnime() {
  const { data, error } = await supabase.rpc("get_random_anime");

  if (error) {
    console.log(error);
  } else {
    console.log(data);
  }

  return data;
}
