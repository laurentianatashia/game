import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

const approvalRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/approvals/queue",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const { cluster, limit = "50", offset = "0" } = request.query as any;
      const where: any = { status: "pending_approval" };
      if (cluster) where.cluster = cluster;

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
                rating: true,
                approvedPosts: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
          take: parseInt(limit),
          skip: parseInt(offset),
        }),
        fastify.prisma.draft.count({ where }),
      ]);
      return { drafts, total };
    }
  );

  fastify.post(
    "/approvals/:id/approve",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const payload = request.user as { userId: string };

      const existing = await fastify.prisma.draft.findUnique({ where: { id } });
      if (!existing) return reply.code(404).send({ error: "Not found" });

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: {
          status: "approved",
          approvedBy: payload.userId,
          approvedAt: new Date(),
        },
      });

      await fastify.prisma.koc.update({
        where: { id: existing.kocId },
        data: { approvedPosts: { increment: 1 } },
      });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "manual_post",
          actor: payload.userId,
          target: id,
          payload: { action: "approved" } as any,
          userId: payload.userId,
        },
      });

      return draft;
    }
  );

  fastify.post(
    "/approvals/:id/reject",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = z.object({ reason: z.string().min(1) }).safeParse(request.body);
      if (!body.success) return reply.code(400).send({ error: "Reason required" });

      const payload = request.user as { userId: string };
      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: {
          status: "rejected",
          rejectionReason: body.data.reason,
        },
      });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "manual_post",
          actor: payload.userId,
          target: id,
          payload: { action: "rejected", reason: body.data.reason } as any,
          userId: payload.userId,
        },
      });

      return draft;
    }
  );

  fastify.post(
    "/approvals/:id/revision",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = z.object({ notes: z.string().min(1) }).safeParse(request.body);
      if (!body.success) return reply.code(400).send({ error: "Notes required" });

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: {
          status: "revision_requested",
          rejectionReason: body.data.notes,
        },
      });

      return draft;
    }
  );
};

export default approvalRoutes;
