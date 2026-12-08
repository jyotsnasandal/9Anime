
import {getTags} from "../services/community.service.js";




export default async function communityRoutes(app){


  app.get("/api/community/tags",async(request,reply)=>{

try {
    const data=await getTags();
      return data;
}

    catch(error){
      console.log(error);

      return reply.code(500).send({error:"failed to load tags"});
    }
    
  });
}
