import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import healthRoutes from "./routes/health.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger as any,
  });

  await app.register(cors, {
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
    credentials: true,
  });

  await app.register(prismaPlugin);
  await app.register(healthRoutes);

  return app;
}
