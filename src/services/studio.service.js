import { supabase } from "../config/supabase.js";

export async function getStudioAnime(studio){

    const{data,error}=await supabase.from("anime"
    ).select("source_id,title,slug,aired_on,poster,status").contains("studios",[studio])


    if(error) throw error;

    return data;
}