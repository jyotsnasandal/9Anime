import { request } from "node:http";
import {
  getAnimeBySlug,
  getEpisodes,
  getEpisodeSources,
} from "../services/animedetail.service.js";
import { setRating } from "../services/rating.service.js";
import { success } from "zod";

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
    const { limit = "50", offset = "0" } = request.query;

    const parsedLimit = Number(limit);
    const parsedOffset = Number(offset);

    if (
      typeof limit !== "string" ||
      typeof offset !== "string" ||
      !Number.isSafeInteger(parsedLimit) ||
      parsedLimit < 1 ||
      !Number.isSafeInteger(parsedOffset) ||
      parsedOffset < 0
    ) {
      return reply.code(400).send({
        error: "Invalid limit or offset",
      });
    }

    try {
      const { slug } = request.params;
      const ep = await getEpisodes(slug, parsedLimit, parsedOffset);

      if (!ep) {
        return reply.code(404).send({ error: "Episodes not found" });
      }

      return {
        data: ep,
      };
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch episodes" });
    }
  });

  // Get episode sources
  app.get("/api/episodes/:epnumber", async (request, reply) => {
    try {
      const { epnumber } = request.params;
      const ep = await getEpisodeSources(epnumber);

      if (!ep) {
        return reply.code(404).send({ error: "Episode not found" });
      }

      return { data: ep };
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: "Failed to fetch episode sources" });
    }
  });

  //set Ratings
  app.post("/api/anime/:anime_id/rating", async (request, reply) => {
    try {
      const { anime_id } = request.params;
      const { userid, rating } = request.body;

      if (!userid || !Number.isInteger(rating) || rating < 1 || rating > 10) {
        return reply.code(400).send({
          error: "Invalid rating",
        });
      }
      const data = setRating(userid, anime_id, rating);

      return reply.code(201).send({
        success: true,
        data,
      });
    } catch (error) {
      return reply.code(500).send({ error: "Failed to Set Ratings" });
    }
  });
}
