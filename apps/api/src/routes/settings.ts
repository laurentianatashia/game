import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { DEFAULT_BRAND_SETTINGS } from "@threadwave/shared";

const settingsSchema = z.object({
  brandName: z.string().min(1).optional(),
  threadsHandle: z.string().min(1).optional(),
  toneOfVoice: z.string().optional(),
  disclosureTag: z.string().optional(),
  bannedKeywords: z.array(z.string()).optional(),
  rateLimits: z
    .object({
      maxPostsPerKocPerDay: z.number().int().min(1).max(500),
      minJitterSeconds: z.number().int().min(60),
      maxJitterSeconds: z.number().int().min(300),
    })
    .optional(),
});

const settingsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/settings",
    { preHandler: [fastify.requireAuth] },
    async () => {
      let settings = await fastify.prisma.brandSettings.findFirst();
      if (!settings) {
        settings = await fastify.prisma.brandSettings.create({
          data: {
            brandName: DEFAULT_BRAND_SETTINGS.brandName,
            threadsHandle: DEFAULT_BRAND_SETTINGS.threadsHandle,
            toneOfVoice: DEFAULT_BRAND_SETTINGS.toneOfVoice,
            disclosureTag: DEFAULT_BRAND_SETTINGS.disclosureTag,
            bannedKeywords: DEFAULT_BRAND_SETTINGS.bannedKeywords,
            rateLimits: DEFAULT_BRAND_SETTINGS.rateLimits as any,
          },
        });
      }
      return settings;
    }
  );

  fastify.patch(
    "/settings",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const parsed = settingsSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const payload = request.user as { userId: string };
      const existing = await fastify.prisma.brandSettings.findFirst();

      const data: any = { ...parsed.data, updatedBy: payload.userId };

      const updated = existing
        ? await fastify.prisma.brandSettings.update({
            where: { id: existing.id },
            data,
          })
        : await fastify.prisma.brandSettings.create({
            data: {
              brandName: DEFAULT_BRAND_SETTINGS.brandName,
              threadsHandle: DEFAULT_BRAND_SETTINGS.threadsHandle,
              toneOfVoice: DEFAULT_BRAND_SETTINGS.toneOfVoice,
              disclosureTag: DEFAULT_BRAND_SETTINGS.disclosureTag,
              bannedKeywords: DEFAULT_BRAND_SETTINGS.bannedKeywords,
              rateLimits: DEFAULT_BRAND_SETTINGS.rateLimits as any,
              ...data,
            },
          });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "settings_changed",
          actor: payload.userId,
          target: "brand_settings",
          payload: parsed.data as any,
          userId: payload.userId,
        },
      });

      return updated;
    }
  );
};

export default settingsRoutes;
