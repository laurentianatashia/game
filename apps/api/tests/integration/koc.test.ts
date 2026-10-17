import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildServer } from "../../src/server.js";
import type { FastifyInstance } from "fastify";

describe("KOC API", () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildServer();
    await app.ready();

    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "admin@threadwave.local", password: "changeme123" },
    });
    token = res.json().token;
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /koc returns KOC list", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/koc",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.json().kocs)).toBe(true);
  });

  it("POST /koc creates a new KOC", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/koc",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        handle: "test_koc_unique",
        displayName: "Test KOC",
        cluster: "parent_mom",
        tier: "nano",
        followersCount: 1000,
      },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().handle).toBe("test_koc_unique");
  });

  it("POST /koc rejects duplicate handle", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/koc",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        handle: "bundarasyaf",
        displayName: "Duplicate",
        cluster: "parent_mom",
      },
    });
    expect(res.statusCode).toBe(409);
  });
});
