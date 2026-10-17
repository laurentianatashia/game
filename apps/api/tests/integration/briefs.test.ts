import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildServer } from "../../src/server.js";
import type { FastifyInstance } from "fastify";

describe("Brief API", () => {
  let app: FastifyInstance;
  let token: string;
  let briefId: string;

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

  it("POST /briefs creates brief", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/briefs",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "Test Brief",
        objective: "engagement",
        description: "Test brief for integration test",
        targetClusters: ["parent_mom"],
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        budgetPerKoc: 25000,
        totalBudget: 250000,
      },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().brief).toBeTruthy();
    briefId = res.json().brief.id;
  });

  it("GET /briefs/:id returns brief with drafts", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/briefs/${briefId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(briefId);
    expect(Array.isArray(res.json().drafts)).toBe(true);
  });
});
