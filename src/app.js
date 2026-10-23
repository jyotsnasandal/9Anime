import Fastify from "fastify";

import cors from "@fastify/cors";

import homeRouters from "./routes/home.routes.js";
import serachRoutes from "./routes/search.routes.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  app.get("/health", async () => ({
    status: "ok",
    service: "anime-core-api",
  }));

  await app.register(cors, {
    origin: process.env.FRONTEND_URL || "https://9anime.onslate.in",
  });
  await app.register(homeRouters);
  await app.register(serachRoutes);

  return app;
}
