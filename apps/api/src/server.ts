import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import settingsRoutes from "./routes/settings.js";
import complianceRoutes from "./routes/compliance.js";
import kocRoutes from "./routes/koc.js";
import briefRoutes from "./routes/briefs.js";
import draftsRoutes from "./routes/drafts.js";
import approvalRoutes from "./routes/approvals.js";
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
  await app.register(authPlugin);
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(settingsRoutes);
  await app.register(complianceRoutes);
  await app.register(kocRoutes);
  await app.register(briefRoutes);
  await app.register(draftsRoutes);
  await app.register(approvalRoutes);

  return app;
}
