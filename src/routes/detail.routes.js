
import {
  getAnimeBySlug,
  getEpisodes,
  getEpisodeSources,
} from "../services/animedetail.service.js";

export default async function detailRoutes(app) {
  // Get anime details
  app.get("/api/anime/:slug", async (request, reply) => {
    try {
      const { slug } = request.params;
      const anime = await getAnimeBySlug(slug);

      if (!anime) {
        return reply.code(404).send({ error: "Anime not found" });
      }

      return { data: anime };
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch anime" });
    }
  });

  // Get episodes
  app.get("/api/anime/:slug/episodes", async (request, reply) => {
    try {
      const { slug } = request.params;
      const ep = await getEpisodes(slug, 10, 0);

      if (!ep) {
        return reply.code(404).send({ error: "Episodes not found" });
      }

      return { data: ep };
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch episodes" });
    }
  });

  // Get episode sources
  app.get("/api/episodes/:epnumber/:lang", async (request, reply) => {
    try {
      const { epnumber, lang } = request.params;
      const ep = await getEpisodeSources(epnumber, lang);

      if (!ep) {
        return reply.code(404).send({ error: "Episode not found" });
      }

      return { data: ep };
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch episode sources" });
    }
  });
}
