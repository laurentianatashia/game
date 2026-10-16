import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import bcrypt from "bcryptjs";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/auth/login", async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid input" });
    }

    const { email, password } = parsed.data;
    const user = await fastify.prisma.user.findUnique({ where: { email } });

    if (!user || !user.active) {
      return reply.code(401).send({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return reply.code(401).send({ error: "Invalid credentials" });
    }

    const token = await reply.jwtSign({ userId: user.id, role: user.role });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await fastify.prisma.session.create({
      data: { userId: user.id, token, expiresAt },
    });

    await fastify.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  });

  fastify.post(
    "/auth/logout",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const auth = request.headers.authorization;
      if (!auth) return reply.code(401).send({ error: "No token" });

      const token = auth.replace("Bearer ", "");
      await fastify.prisma.session.deleteMany({ where: { token } });
      return { ok: true };
    }
  );

  fastify.get(
    "/auth/me",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const payload = request.user as { userId: string };
      const user = await fastify.prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, email: true, name: true, role: true },
      });
      return { user };
    }
  );
};

export default authRoutes;
