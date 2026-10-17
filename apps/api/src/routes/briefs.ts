import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { KOC_CLUSTERS, KOC_TIERS } from "@threadwave/shared";
import { getQueue } from "@threadwave/queues";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  objective: z.enum(["amplify_launch", "seasonal_push", "engagement", "awareness"]),
  description: z.string().min(1).max(2000),
  targetClusters: z.array(z.enum(Object.keys(KOC_CLUSTERS) as [string, ...string[]])).min(1),
  targetTier: z.enum(Object.keys(KOC_TIERS) as [string, ...string[]]).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  budgetPerKoc: z.number().min(0),
  totalBudget: z.number().min(0),
});

const briefRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/briefs",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const { status, limit = "50", offset = "0" } = request.query as any;
      const where: any = {};
      if (status) where.status = status;

      const [briefs, total] = await Promise.all([
        fastify.prisma.brief.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: parseInt(limit),
          skip: parseInt(offset),
        }),
        fastify.prisma.brief.count({ where }),
      ]);
      return { briefs, total };
    }
  );

  fastify.post(
    "/briefs",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const parsed = createSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const payload = request.user as { userId: string };
      const brief = await fastify.prisma.brief.create({
        data: {
          title: parsed.data.title,
          objective: parsed.data.objective,
          description: parsed.data.description,
          targetClusters: parsed.data.targetClusters,
          targetTier: parsed.data.targetTier || null,
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          budgetPerKoc: parsed.data.budgetPerKoc,
          totalBudget: parsed.data.totalBudget,
          createdBy: payload.userId,
          status: "active",
        },
      });

      const kocs = await fastify.prisma.koc.findMany({
        where: {
          active: true,
          verified: true,
          cluster: { in: parsed.data.targetClusters },
          ...(parsed.data.targetTier ? { tier: parsed.data.targetTier } : {}),
        },
        take: 100,
      });

      const drafts = await fastify.prisma.draft.createMany({
        data: kocs.map((koc) => ({
          briefId: brief.id,
          kocId: koc.id,
          cluster: koc.cluster,
          rawDraft: "",
          status: "pending_generation" as const,
        })),
      });

      const createdDrafts = await fastify.prisma.draft.findMany({
        where: { briefId: brief.id },
        select: { id: true },
      });

      for (const draft of createdDrafts) {
        await getQueue("draftGenerate").add(
          "generate",
          { draftId: draft.id },
          { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
        );
      }

      return { brief, draftsCreated: drafts.count };
    }
  );

  fastify.get(
    "/briefs/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const brief = await fastify.prisma.brief.findUnique({
        where: { id },
        include: {
          drafts: {
            include: {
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
            take: 100,
          },
        },
      });
      if (!brief) return reply.code(404).send({ error: "Not found" });
      return brief;
    }
  );

  fastify.patch(
    "/briefs/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsed = z
        .object({
          status: z.enum(["draft", "active", "paused", "completed", "cancelled"]),
        })
        .safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }
      const brief = await fastify.prisma.brief.update({
        where: { id },
        data: { status: parsed.data.status },
      });
      return brief;
    }
  );
};

export default briefRoutes;
