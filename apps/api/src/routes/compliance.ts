import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

const listSchema = z.object({
  type: z.string().optional(),
  actor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const complianceRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/compliance/events",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const parsed = listSchema.safeParse(request.query);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const { type, actor, limit, offset } = parsed.data;
      const where: any = {};
      if (type) where.type = type;
      if (actor) where.actor = actor;

      const [events, total] = await Promise.all([
        fastify.prisma.complianceEvent.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: limit,
          skip: offset,
        }),
        fastify.prisma.complianceEvent.count({ where }),
      ]);

      return { events, total, limit, offset };
    }
  );

  fastify.get(
    "/compliance/kill-switch",
    { preHandler: [fastify.requireAuth] },
    async () => {
      const ks = await fastify.prisma.killSwitch.findFirst();
      return ks ?? { active: false };
    }
  );

  fastify.post(
    "/compliance/kill-switch/activate",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const body = z.object({ reason: z.string().min(1) }).safeParse(request.body);
      if (!body.success) {
        return reply.code(400).send({ error: "Reason required" });
      }

      const payload = request.user as { userId: string };
      const existing = await fastify.prisma.killSwitch.findFirst();
      const ks = existing
        ? await fastify.prisma.killSwitch.update({
            where: { id: existing.id },
            data: {
              active: true,
              reason: body.data.reason,
              activatedBy: payload.userId,
              activatedAt: new Date(),
              deactivatedAt: null,
            },
          })
        : await fastify.prisma.killSwitch.create({
            data: {
              active: true,
              reason: body.data.reason,
              activatedBy: payload.userId,
              activatedAt: new Date(),
            },
          });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "kill_switch_activated",
          actor: payload.userId,
          target: "global",
          payload: { reason: body.data.reason } as any,
          userId: payload.userId,
        },
      });

      return ks;
    }
  );

  fastify.post(
    "/compliance/kill-switch/deactivate",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const payload = request.user as { userId: string };
      const existing = await fastify.prisma.killSwitch.findFirst();
      const ks = existing
        ? await fastify.prisma.killSwitch.update({
            where: { id: existing.id },
            data: { active: false, deactivatedAt: new Date() },
          })
        : await fastify.prisma.killSwitch.create({
            data: { active: false, deactivatedAt: new Date() },
          });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "kill_switch_activated",
          actor: payload.userId,
          target: "global",
          payload: { action: "deactivated" } as any,
          userId: payload.userId,
        },
      });

      return ks;
    }
  );
};

export default complianceRoutes;
