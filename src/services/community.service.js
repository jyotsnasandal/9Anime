
import { supabase } from "../config/supabase.js";


export async function getTags(){
const {data,error}=await supabase.
from("community_tags").select("*").order(`created_at`,{ascending:true});

 if(error){
    throw error
 }
  return data;
}

export async function getCommunityMessages(tag_id){

  const {data,error}=await supabase
    .from("community").select("*").eq("tag_id",tag_id).order(`created_at`,{ascending :true });


  if (error) {
    throw error;
    
  }
  return data;
} 
