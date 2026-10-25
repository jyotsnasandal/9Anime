import { getAllGenre, getGenreAnime } from "../services/genre.service.js";

export default async function genreRoutes(app) {
  app.get("/api/genres", async (request, reply) => {
    try {
      const genres = await getAllGenre();

      return reply.send({ data: genres });
    } catch (error) {
      request.log.error(error);

      return reply.code(500).send({
        error: "Failed to fetch genres",
      });
    }
  });
  app.get("/api/genre/:slug", async (request, reply) => {
    const { limit = "20", offset = "0" } = request.query;
    const parsedLimit = Number(limit);
    const parsedOffset = Number(offset);
    const { slug } = request.params;
    if (
      typeof limit !== "string" ||
      typeof offset !== "string" ||
      !Number.isSafeInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 50 ||
      !Number.isSafeInteger(parsedOffset) ||
      parsedOffset < 0
    ) {
      return reply.code(400).send({
        error: "Invalid limit or offset",
      });
    }

    try {
      const response = await getGenreAnime(slug, parsedLimit, parsedOffset);
      return reply.send({ data: response });
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch anime" });
    }
  });
}
