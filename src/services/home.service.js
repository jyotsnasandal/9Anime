import { supabase } from "../config/supabase.js";

export async function getTopAnime(limit = 10, offset = 0) {
  const { data, error } = await supabase
    .from("trending")
    .select(
      "ani_id"
    )
   
  

  if (error) {
    throw error;
  }
  const ids = data.map((item) => item.ani_id);
  const{data: animeData, error: animeError} = await supabase
    .from("anime")
    .select("id, title, slug, poster, background_image, description, score, duration, is_sub, is_dub, rating")
    .in("ani_id", ids)
.order("score", { ascending: false })
    .range(offset, offset + limit - 1);

  if (animeError) {
    throw animeError;
  }

  return animeData;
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
