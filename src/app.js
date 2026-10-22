import Fastify from "fastify";

import cors from "@fastify/cors";

import homeRouters from "./routes/home.routes.js";
import serachRoutes from "./routes/search.routes.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  });
  await app.register(homeRouters);
  await app.register(serachRoutes);

  return app;
}
