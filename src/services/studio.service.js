import { supabase } from "../config/supabase.js";

export async function getStudioAnime(studio){

    const{data,error}=await supabase.from("anime"
    ) .select("id, title, slug, poster, genres, aired_on, status, duration, is_sub, is_dub, rating, score").contains("studios",[studio])


    if(error) throw error;

 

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