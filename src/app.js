import Fastify from "fastify";

import cors from "@fastify/cors";

import homeRouters from "./routes/home.routes";

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  });
  await app.register(homeRouters);

  return app;
}
