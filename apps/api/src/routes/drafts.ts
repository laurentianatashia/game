import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { getQueue } from "@threadwave/queues";

const updateSchema = z.object({
  finalDraft: z.string().min(1).max(5000).optional(),
});

const draftsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/drafts/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const draft = await fastify.prisma.draft.findUnique({
        where: { id },
        include: {
          brief: true,
          koc: {
            select: {
              id: true,
              handle: true,
              displayName: true,
              cluster: true,
              tier: true,
              bio: true,
            },
          },
        },
      });
      if (!draft) return reply.code(404).send({ error: "Not found" });
      return draft;
    }
  );

  fastify.patch(
    "/drafts/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsed = updateSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: parsed.data,
      });
      return draft;
    }
  );

  fastify.post(
    "/drafts/:id/posted",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = z.object({ postedUrl: z.string().url() }).safeParse(request.body);
      if (!body.success) return reply.code(400).send({ error: "URL required" });

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: {
          status: "posted",
          postedUrl: body.data.postedUrl,
          postedAt: new Date(),
        },
      });

      await getQueue("sentimentAnalyze").add("analyze", {
        draftId: draft.id,
        text: draft.finalDraft || draft.adaptedDraft || draft.rawDraft,
      });

      return draft;
    }
  );

  fastify.get(
    "/drafts",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const { status, briefId, kocId, limit = "50", offset = "0" } = request.query as any;
      const where: any = {};
      if (status) where.status = status;
      if (briefId) where.briefId = briefId;
      if (kocId) where.kocId = kocId;

      const [drafts, total] = await Promise.all([
        fastify.prisma.draft.findMany({
          where,
          include: {
            brief: { select: { id: true, title: true, objective: true } },
            koc: {
              select: {
                id: true,
                handle: true,
                displayName: true,
                cluster: true,
                tier: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: parseInt(limit),
          skip: parseInt(offset),
        }),
        fastify.prisma.draft.count({ where }),
      ]);
      return { drafts, total };
    }
  );
};

export default draftsRoutes;
