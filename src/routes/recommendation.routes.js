import { getRecommendations } from "../services/recommendation.service.js";
import { isValidSlug, parseInteger } from "../utils/validators.js";

export default async function recommendationRoutes(app) {
  app.get("/api/recommendations/:slug", async (request, reply) => {
    const { slug } = request.params;
    const limit = parseInteger(request.query.limit, {
      fallback: 20,
      min: 1,
      max: 20,
    });

    if (!isValidSlug(slug)) {
      return reply.code(400).send({ error: "Invalid slug" });
    }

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