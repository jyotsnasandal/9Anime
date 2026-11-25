import { request } from "node:http";
import { getStudioAnime } from "../services/studio.service.js";

export default async function studioRoutes(app){
    app.get("/api/studio/:slug",async(request,reply)=>{
        const{slug}=request.params;
        try{
            const response=await getStudioAnime(slug);
            return reply.send({data:response})
        }catch(error){
        return reply.code(500).send({ error: "Failed to fetch anime" });
        }
    })
}