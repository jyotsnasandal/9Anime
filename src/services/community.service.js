
import { da } from "zod/locales";
import { supabase } from "../config/supabase.js";


export async function getTags(){
const {data,error}=await supabase.
from("community_tags").select("*").order(`created_at`,{ascending:true});

 if(error){
    throw error
 }
  return data;
}

export async function getCommunityMessages(){

  const {data,error}=await supabase
    .from("community").select(`id,created_at,user_id,username,tag_id,title,description,  
      community_tags (
        name
      )`).order(`created_at`,{ascending :true });


  if (error) {
    throw error;
    
  }


  return data;
} 
