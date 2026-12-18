import {
  getTags,
  getCommunityMessages,
} from "../services/community.service.js";

export default async function communityRoutes(app) {
  app.get("/api/community/tags", async (request, reply) => {
    try {
      const data = getTags();
      return data;
    } catch (error) {
      console.log(error);

      return reply.code(500).send({ error: "failed to load tags" });
    }
  });

  app.get("/api/community", async (request, reply) => {
    try {
      const data = getCommunityMessages();
      return data;
    } catch (error) {
      console.log(error);
      return reply.code(500).send({ error: "failed to load community messages" });
    }
  });
}
