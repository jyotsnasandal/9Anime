import { getRecommendations } from "../services/recommendation.service.js";
import { isValidSlug, parseInteger } from "../utils/validators.js";

export default async function recommendationRoutes(app) {
  app.get("/api/recommendations/:slug", async (request, reply) => {
    const { slug } = request.params;

    if (!isValidSlug(slug)) {
      return reply.code(400).send({ error: "Invalid slug" });
    }

    const limit = parseInteger(request.query.limit, {
      fallback: 10,
      min: 1,
      max: 50,
    });

    if (limit === null) {
      return reply.code(400).send({ error: "Invalid limit" });
    }

    try {
      const data = await getRecommendations(slug, limit);

      if (!data) {
        return reply.code(404).send({ error: "Anime not found" });
      }

      return reply.send({ data });
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch recommendations" });
    }
  });
}