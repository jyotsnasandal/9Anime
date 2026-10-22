import { request } from "node:http";
import { getTopAnime } from "../services/home.service";

export default async function homeRouters(app) {
  app.get("/api/home/popular", async (request, reply) => {
    try{
        const anime=await getTopAnime();
        return{data:anime};

    }
    catch(e){
        request.log.error(e);
        return reply.code(500).send({
            error:"Failed to fetch request",
        })
    }
  });
}
