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
    const { name } = request.query;

    try {
      const response = await getGenreAnime(name);
      return reply.send({ data: response });
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch anime" });
    }
  });
}
