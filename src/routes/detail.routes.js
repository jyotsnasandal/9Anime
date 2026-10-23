import { getAnimeBySlug } from "../services/animedetail.service.js";

export default async function detailRoutes(app) {
  app.get("/api/anime/:slug", async (request, reply) => {
    try {
      const { slug } = request.params;
      const anime = await getAnimeBySlug(slug);
      if (!anime) {
        return reply.code(404).send({
          error: "Anime not found",
        });
      }
      return { data: anime };
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({
        error: "Failed to fetch anime",
      });
    }
  });
}
