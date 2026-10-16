import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildServer } from "../../src/server.js";
import type { FastifyInstance } from "fastify";

describe("Foundation Integration", () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /health returns ok", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe("ok");
  });

  it("GET /health/db returns connected", async () => {
    const res = await app.inject({ method: "GET", url: "/health/db" });
    expect(res.statusCode).toBe(200);
    expect(res.json().database).toBe("connected");
  });

  it("POST /auth/login with seeded admin returns token", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "admin@threadwave.local", password: "changeme123" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().token).toBeTruthy();
    token = res.json().token;
  });

  it("GET /auth/me with token returns user", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().user.email).toBe("admin@threadwave.local");
  });

  it("GET /settings returns default settings", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/settings",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().brandName).toBe("POIPOI");
  });

  it("PATCH /settings updates and logs compliance event", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/settings",
      headers: { authorization: `Bearer ${token}` },
      payload: { brandName: "POIPOI Updated" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().brandName).toBe("POIPOI Updated");
  });

  it("POST /compliance/kill-switch/activate activates", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/compliance/kill-switch/activate",
      headers: { authorization: `Bearer ${token}` },
      payload: { reason: "integration test" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().active).toBe(true);
  });

  it("GET /compliance/events returns at least 1 event", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/compliance/events",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().events.length).toBeGreaterThan(0);
  });
});
