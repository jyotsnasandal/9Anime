import { getAllGenre, getGenreAnime } from "../services/genre.service.js";
import { isValidName, parseInteger } from "../utils/validators.js";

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
    const { slug } = request.params;
    const limit = parseInteger(request.query.limit, {
      fallback: 20,
      min: 1,
      max: 50,
    });
    const offset = parseInteger(request.query.offset, {
      fallback: 0,
      min: 0,
      max: 100000,
    });

    if (!isValidName(slug)) {
      return reply.code(400).send({ error: "Invalid genre" });
    }

    if (limit === null || offset === null) {
      return reply.code(400).send({ error: "Invalid limit or offset" });
    }

    try {
      const response = await getGenreAnime(slug, limit, offset);
      return reply.send({ data: response });
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch anime" });
    }
  });
}