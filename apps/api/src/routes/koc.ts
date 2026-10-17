import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { KOC_CLUSTERS, KOC_TIERS } from "@threadwave/shared";

const createSchema = z.object({
  handle: z.string().min(1).max(50),
  displayName: z.string().min(1).max(100),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
  cluster: z.enum(Object.keys(KOC_CLUSTERS) as [string, ...string[]]),
  tier: z.enum(Object.keys(KOC_TIERS) as [string, ...string[]]).default("nano"),
  followersCount: z.number().int().min(0).default(0),
  threadsUrl: z.string().url().optional(),
  kycData: z.record(z.string()).optional(),
});

const listSchema = z.object({
  cluster: z.string().optional(),
  tier: z.string().optional(),
  active: z.coerce.boolean().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const kocRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/koc",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const parsed = listSchema.safeParse(request.query);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const { cluster, tier, active, search, limit, offset } = parsed.data;
      const where: any = {};
      if (cluster) where.cluster = cluster;
      if (tier) where.tier = tier;
      if (active !== undefined) where.active = active;
      if (search) {
        where.OR = [
          { handle: { contains: search, mode: "insensitive" } },
          { displayName: { contains: search, mode: "insensitive" } },
        ];
      }

      const [kocs, total] = await Promise.all([
        fastify.prisma.koc.findMany({
          where,
          orderBy: { joinedAt: "desc" },
          take: limit,
          skip: offset,
          select: {
            id: true,
            handle: true,
            displayName: true,
            bio: true,
            avatarUrl: true,
            cluster: true,
            tier: true,
            followersCount: true,
            threadsUrl: true,
            verified: true,
            active: true,
            rating: true,
            approvedPosts: true,
            joinedAt: true,
            lastActiveAt: true,
          },
        }),
        fastify.prisma.koc.count({ where }),
      ]);

      return { kocs, total, limit, offset };
    }
  );

  fastify.post(
    "/koc",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const parsed = createSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const existing = await fastify.prisma.koc.findUnique({
        where: { handle: parsed.data.handle },
      });
      if (existing) {
        return reply.code(409).send({ error: "Handle already exists" });
      }

      const koc = await fastify.prisma.koc.create({
        data: {
          handle: parsed.data.handle,
          displayName: parsed.data.displayName,
          bio: parsed.data.bio,
          avatarUrl: parsed.data.avatarUrl,
          cluster: parsed.data.cluster,
          tier: parsed.data.tier,
          followersCount: parsed.data.followersCount,
          threadsUrl: parsed.data.threadsUrl,
          kycData: parsed.data.kycData as any,
        },
      });

      const payload = request.user as { userId: string };
      await fastify.prisma.complianceEvent.create({
        data: {
          type: "settings_changed",
          actor: payload.userId,
          target: koc.id,
          payload: { action: "koc_created", handle: koc.handle } as any,
          userId: payload.userId,
        },
      });

      return koc;
    }
  );

  fastify.get(
    "/koc/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const koc = await fastify.prisma.koc.findUnique({
        where: { id },
        include: {
          drafts: {
            orderBy: { createdAt: "desc" },
            take: 20,
            select: {
              id: true,
              status: true,
              rawDraft: true,
              adaptedDraft: true,
              finalDraft: true,
              createdAt: true,
            },
          },
        },
      });
      if (!koc) return reply.code(404).send({ error: "Not found" });
      return koc;
    }
  );

  fastify.patch(
    "/koc/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsed = createSchema.partial().safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const koc = await fastify.prisma.koc.update({
        where: { id },
        data: parsed.data as any,
      });
      return koc;
    }
  );

  fastify.delete(
    "/koc/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const koc = await fastify.prisma.koc.update({
        where: { id },
        data: { active: false },
      });
      return koc;
    }
  );
};

export default kocRoutes;
