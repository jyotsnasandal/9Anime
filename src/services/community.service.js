
import { supabase } from "../config/supabase.js";
export async function getTags(){

  const {data,error}=await supabase.from("community_tags").select("*").order(`created_at`,{ascending:true});


if(error){
    throw error
  }


  return data;
}


