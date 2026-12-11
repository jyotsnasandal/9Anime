import {
  getAllAnime,
  getRecentlyAdded,
  getTopAnime,
  randomAnime,
} from "../services/home.service.js";

export default async function homeRoutes(app) {
    app.get("/api/home/random-anime", async (request, reply) => {
  try {
      const data = await randomAnime();
      return data;
    } catch (error) {
      console.log(error);

      return reply.code(500).send({
        error: "Failed to load anime",
      });
    }
  });

  app.get("/api/home/all-anime", async (request, reply) => {
    const { limit = "20", offset = "0" } = request.query;

    const parsedLimit = Number(limit);
    const parsedOffset = Number(offset);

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
      const data = await getAllAnime(parsedLimit, parsedOffset);

      return {
        data,
        pagination: {
          limit: parsedLimit,
          offset: parsedOffset,
          count: data.length,
          hasMore: data.length === parsedLimit,
        },
      };
    } catch (error) {
      console.log(error);

      return reply.code(500).send({
        error: "Failed to fetch all anime",
      });
    }
  });

  app.get("/api/home/popular", async (request, reply) => {
    const { limit = "10", offset = "0" } = request.query;

    const parsedLimit = Number(limit);
    const parsedOffset = Number(offset);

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
      const data = await getTopAnime(parsedLimit, parsedOffset);

      return {
        data,
        pagination: {
          limit: parsedLimit,
          offset: parsedOffset,
          count: data.length,
          hasMore: data.length === parsedLimit,
        },
      };
    } catch (error) {
      request.log.error(error);

      return reply.code(500).send({
        error: "Failed to fetch popular anime",
      });
    }
  });

  app.get("/api/home/recently-added", async (request, reply) => {
    const { limit = "10", offset = "0" } = request.query;

    const parsedLimit = Number(limit);
    const parsedOffset = Number(offset);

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
      const data = await getRecentlyAdded(parsedLimit, parsedOffset);
      return {
        data,
        pagination: {
          limit: parsedLimit,
          offset: parsedOffset,
          count: data.length,
          hasMore: data.length === parsedLimit,
        },
      };
    } catch (error) {
      console.log(error);

      return reply.code(500).send({
        error: "Failed to fetch Recently added",
      });
    }
  });
}
