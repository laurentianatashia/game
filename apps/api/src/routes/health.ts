import type { FastifyPluginAsync } from "fastify";

const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/health", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });

  fastify.get("/health/db", async () => {
    try {
      await fastify.prisma.$queryRaw`SELECT 1`;
      return { status: "ok", database: "connected" };
    } catch (err) {
      fastify.log.error({ err }, "DB health check failed");
      return { status: "error", database: "disconnected" };
    }
  });
};

export default healthRoutes;
