import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildServer } from "../../src/server.js";
import type { FastifyInstance } from "fastify";

describe("Approval API", () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildServer();
    await app.ready();

    const login = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "admin@threadwave.local", password: "changeme123" },
    });
    token = login.json().token;
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /approvals/queue returns pending drafts", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/approvals/queue",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.json().drafts)).toBe(true);
  });
});
