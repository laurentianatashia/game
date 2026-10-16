# Threadwave Phase 0 — Foundation Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bangun pondasi engine Threadwave (database schema, queue system, AI prompt library, compliance SOP, auth, basic dashboard shell) sebagai landasan untuk Phase 1+.

**Architecture:** Monorepo dengan 3 apps — `apps/web` (dashboard Next.js), `apps/api` (backend Node.js + Fastify), `apps/worker` (background job processor BullMQ). Shared types di `packages/shared`. Database PostgreSQL, queue Redis, AI via OpenAI/Anthropic SDK.

**Tech Stack:**
- Frontend: Next.js 14, TypeScript, shadcn/ui, TailwindCSS
- Backend: Node.js 20, Fastify, TypeScript, Prisma ORM
- Queue: BullMQ + Redis
- AI: OpenAI SDK + Anthropic SDK
- DB: PostgreSQL 15
- Testing: Vitest (unit/integration), Playwright (e2e)
- Monorepo: pnpm workspaces + Turborepo

**Reference Spec:** `docs/superpowers/specs/2026-10-16-threadwave-design.md` (Phase 0 section)

**Scope:** INI PLAN UNTUK PHASE 0 ONLY (1 bulan). Phase 1+ akan punya plan terpisah.

---

## File Structure (akan dibuat)

```
threadwave/
├── apps/
│   ├── web/              # Next.js dashboard
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Landing/login
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx        # Dashboard shell
│   │   │   │   ├── page.tsx          # Overview
│   │   │   │   ├── settings/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── compliance/
│   │   │   │       └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn components
│   │   │   ├── shell/
│   │   │   │   ├── sidebar.tsx
│   │   │   │   ├── topbar.tsx
│   │   │   │   └── kill-switch.tsx
│   │   │   └── auth/
│   │   │       └── login-form.tsx
│   │   └── lib/
│   │       ├── auth.ts
│   │       └── api.ts
│   ├── api/              # Fastify backend
│   │   ├── src/
│   │   │   ├── index.ts              # Entry point
│   │   │   ├── server.ts             # Fastify setup
│   │   │   ├── routes/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── health.ts
│   │   │   │   ├── settings.ts
│   │   │   │   └── compliance.ts
│   │   │   ├── plugins/
│   │   │   │   ├── prisma.ts
│   │   │   │   ├── auth.ts
│   │   │   │   └── rate-limit.ts
│   │   │   ├── lib/
│   │   │   │   ├── logger.ts
│   │   │   │   └── env.ts
│   │   │   └── workers/
│   │   │       └── (empty for Phase 0)
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts
│   └── worker/           # Background job processor
│       ├── src/
│       │   ├── index.ts
│       │   ├── queues.ts
│       │   └── jobs/
│       └── (jobs added in later phases)
├── packages/
│   └── shared/           # Shared types
│       ├── src/
│       │   ├── types/
│       │   │   ├── user.ts
│       │   │   ├── settings.ts
│       │   │   └── compliance.ts
│       │   └── index.ts
│       └── package.json
├── docs/
│   ├── compliance/
│   │   ├── SOP.md
│   │   ├── disclosure-template.md
│   │   └── banned-keywords.md
│   ├── ai-prompts/
│   │   ├── README.md
│   │   ├── draft-generator.ts
│   │   ├── sentiment-analyzer.ts
│   │   └── tone-adapter.ts
│   └── superpowers/
│       ├── specs/2026-10-16-threadwave-design.md
│       └── plans/2026-10-16-threadwave-phase0-foundation.md
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

---

## Task 1: Monorepo Bootstrap

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `.gitignore`
- Create: `README.md`
- Create: `tsconfig.base.json`

- [ ] **Step 1: Init repo & install pnpm**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git init
git config user.email "dev@threadwave.local"
git config user.name "Threadwave Dev"
npm install -g pnpm@8
```

- [ ] **Step 2: Create root package.json**

```json
{
  "name": "threadwave",
  "private": true,
  "version": "0.1.0",
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck"
  },
  "devDependencies": {
    "turbo": "^1.11.0",
    "typescript": "^5.3.0"
  },
  "packageManager": "pnpm@8.10.0"
}
```

- [ ] **Step 3: Create pnpm-workspace.yaml**

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

- [ ] **Step 4: Create turbo.json**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "lint": {},
    "typecheck": {
      "dependsOn": ["^build"]
    }
  }
}
```

- [ ] **Step 5: Create .gitignore**

```
node_modules/
.next/
dist/
.turbo/
*.log
.env
.env.local
coverage/
.DS_Store
prisma/migrations/dev/
```

- [ ] **Step 6: Create tsconfig.base.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  }
}
```

- [ ] **Step 7: Create README.md**

```markdown
# Threadwave

KOC network + AI brand assistant untuk Threads.

## Setup

\`\`\`bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm dev
\`\`\`

## Structure

- \`apps/web\` - Next.js dashboard
- \`apps/api\` - Fastify backend
- \`apps/worker\` - Background job processor
- \`packages/shared\` - Shared TypeScript types

See \`docs/superpowers/specs/2026-10-16-threadwave-design.md\`.
```

- [ ] **Step 8: Install deps & commit**

```bash
pnpm install
git add .
git commit -m "chore: monorepo bootstrap with pnpm + turbo"
```

Expected: Commit created, no errors.

---

## Task 2: Shared Types Package

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/types/user.ts`
- Create: `packages/shared/src/types/settings.ts`
- Create: `packages/shared/src/types/compliance.ts`

- [ ] **Step 1: Create packages/shared/package.json**

```json
{
  "name": "@threadwave/shared",
  "version": "0.1.0",
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.3.0"
  }
}
```

- [ ] **Step 2: Create packages/shared/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "include": ["src/**/*"]
}
```

- [ ] **Step 3: Create types/user.ts**

```typescript
export type UserRole = "admin" | "brand_manager" | "reviewer" | "viewer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  lastLoginAt: Date | null;
  active: boolean;
}

export interface Session {
  userId: string;
  token: string;
  expiresAt: Date;
}
```

- [ ] **Step 4: Create types/settings.ts**

```typescript
export interface BrandSettings {
  brandName: string;
  threadsHandle: string;
  toneOfVoice: string;
  disclosureTag: string;
  bannedKeywords: string[];
  rateLimits: {
    maxPostsPerKocPerDay: number;
    minJitterSeconds: number;
    maxJitterSeconds: number;
  };
}

export const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  brandName: "POIPOI",
  threadsHandle: "@poipoi.id",
  toneOfVoice: "Playful untuk anak, edukatif untuk orang tua. Hybrid.",
  disclosureTag: "#ad #sponsored",
  bannedKeywords: ["palsu", "bohong", "garansi 100% sembuh"],
  rateLimits: {
    maxPostsPerKocPerDay: 50,
    minJitterSeconds: 300,
    maxJitterSeconds: 2700,
  },
};
```

- [ ] **Step 5: Create types/compliance.ts**

```typescript
export type ComplianceEventType =
  | "auto_post"
  | "manual_post"
  | "auto_reply"
  | "manual_reply"
  | "kill_switch_activated"
  | "settings_changed"
  | "user_login";

export interface ComplianceEvent {
  id: string;
  type: ComplianceEventType;
  actor: string;
  target: string | null;
  payload: Record<string, unknown>;
  createdAt: Date;
}

export interface DisclosureTemplate {
  id: string;
  name: string;
  content: string;
  language: "id" | "en";
}
```

- [ ] **Step 6: Create index.ts**

```typescript
export * from "./types/user.js";
export * from "./types/settings.js";
export * from "./types/compliance.js";
```

- [ ] **Step 7: Install & verify typecheck**

```bash
cd packages/shared
pnpm install
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 8: Commit**

```bash
git add packages/shared
git commit -m "feat(shared): add types for user, settings, compliance"
```

---

## Task 3: Database Schema (Prisma)

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/prisma/schema.prisma`
- Create: `apps/api/.env.example`

- [ ] **Step 1: Create apps/api/package.json**

```json
{
  "name": "@threadwave/api",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest",
    "lint": "eslint src",
    "typecheck": "tsc --noEmit",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev"
  },
  "dependencies": {
    "@fastify/cors": "^9.0.0",
    "@fastify/jwt": "^8.0.0",
    "@fastify/rate-limit": "^9.0.0",
    "@prisma/client": "^5.10.0",
    "@threadwave/shared": "workspace:*",
    "dotenv": "^16.3.0",
    "fastify": "^4.26.0",
    "pino": "^8.17.0",
    "pino-pretty": "^10.3.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "prisma": "^5.10.0",
    "tsx": "^4.7.0",
    "typescript": "^5.3.0",
    "vitest": "^1.2.0"
  }
}
```

- [ ] **Step 2: Create apps/api/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src/**/*", "prisma/**/*"]
}
```

- [ ] **Step 3: Create prisma/schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String
  passwordHash  String
  role          String   @default("viewer")
  active        Boolean  @default(true)
  createdAt     DateTime @default(now())
  lastLoginAt   DateTime?
  sessions      Session[]
  events        ComplianceEvent[]
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([token])
  @@index([expiresAt])
}

model BrandSettings {
  id              String   @id @default(cuid())
  brandName       String   @default("POIPOI")
  threadsHandle   String   @default("@poipoi.id")
  toneOfVoice     String   @default("")
  disclosureTag   String   @default("#ad #sponsored")
  bannedKeywords  String[] @default([])
  rateLimits      Json     @default("{\"maxPostsPerKocPerDay\":50,\"minJitterSeconds\":300,\"maxJitterSeconds\":2700}")
  updatedAt       DateTime @updatedAt
  updatedBy       String?
}

model ComplianceEvent {
  id        String   @id @default(cuid())
  type      String
  actor     String
  target    String?
  payload   Json
  createdAt DateTime @default(now())
  userId    String?
  user      User?    @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([type])
  @@index([createdAt])
  @@index([userId])
}

model KillSwitch {
  id        String   @id @default(cuid())
  active    Boolean  @default(false)
  reason    String?
  activatedBy String?
  activatedAt DateTime?
  deactivatedAt DateTime?
}
```

- [ ] **Step 4: Create apps/api/.env.example**

```bash
DATABASE_URL="postgresql://threadwave:threadwave@localhost:5432/threadwave?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="change-me-in-production-min-32-chars"
PORT=3001
LOG_LEVEL="info"
NODE_ENV="development"
```

- [ ] **Step 5: Install & generate prisma client**

```bash
cd apps/api
cp .env.example .env
pnpm install
pnpm prisma:generate
```

Expected: `✔ Generated Prisma Client` in console.

- [ ] **Step 6: Commit**

```bash
git add apps/api/package.json apps/api/tsconfig.json apps/api/prisma apps/api/.env.example
git commit -m "feat(api): prisma schema for users, settings, compliance"
```

---

## Task 4: Docker Compose for Local Dev

**Files:**
- Create: `docker-compose.yml`

- [ ] **Step 1: Create docker-compose.yml**

```yaml
version: "3.9"
services:
  postgres:
    image: postgres:15-alpine
    container_name: threadwave-postgres
    environment:
      POSTGRES_USER: threadwave
      POSTGRES_PASSWORD: threadwave
      POSTGRES_DB: threadwave
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U threadwave"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: threadwave-redis
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres-data:
```

- [ ] **Step 2: Start containers & migrate**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
docker compose up -d
sleep 5
cd apps/api
pnpm prisma migrate dev --name init
```

Expected: Prisma migration applied, tables created in postgres.

- [ ] **Step 3: Commit**

```bash
git add docker-compose.yml
git commit -m "chore: docker compose for postgres + redis local dev"
```

---

## Task 5: Fastify Server Bootstrap

**Files:**
- Create: `apps/api/src/lib/env.ts`
- Create: `apps/api/src/lib/logger.ts`
- Create: `apps/api/src/plugins/prisma.ts`
- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/index.ts`
- Create: `apps/api/src/routes/health.ts`

- [ ] **Step 1: Create lib/env.ts**

```typescript
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  PORT: z.coerce.number().default(3001),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

export const env = envSchema.parse(process.env);
```

- [ ] **Step 2: Create lib/logger.ts**

```typescript
import pino from "pino";
import { env } from "./env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV === "development"
      ? { target: "pino-pretty", options: { colorize: true } }
      : undefined,
});
```

- [ ] **Step 3: Create plugins/prisma.ts**

```typescript
import { PrismaClient } from "@prisma/client";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

const prismaPlugin: FastifyPluginAsync = async (fastify) => {
  const prisma = new PrismaClient({
    log: ["error", "warn"],
  });

  await prisma.$connect();

  fastify.decorate("prisma", prisma);

  fastify.addHook("onClose", async () => {
    await prisma.$disconnect();
  });
};

export default fp(prismaPlugin, { name: "prisma" });
```

- [ ] **Step 4: Create routes/health.ts**

```typescript
import type { FastifyPluginAsync } from "fastify";

const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/health", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });

  fastify.get("/health/db", async () => {
    try {
      await fastify.prisma.$queryRaw`SELECT 1`;
      return { status: "ok", database: "connected" };
    } catch (err) {
      fastify.log.error({ err }, "DB health check failed");
      return { status: "error", database: "disconnected" };
    }
  });
};

export default healthRoutes;
```

- [ ] **Step 5: Create server.ts**

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import healthRoutes from "./routes/health.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger,
  });

  await app.register(cors, {
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
    credentials: true,
  });

  await app.register(prismaPlugin);
  await app.register(healthRoutes);

  return app;
}
```

- [ ] **Step 6: Create index.ts**

```typescript
import { buildServer } from "./server.js";
import { env } from "./lib/env.js";

const app = await buildServer();

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  app.log.info(`Threadwave API running on port ${env.PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
```

- [ ] **Step 7: Test server runs**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm dev
```

Expected: Server starts, `Threadwave API running on port 3001` logged.

In another terminal:
```bash
curl http://localhost:3001/health
curl http://localhost:3001/health/db
```

Expected:
- `/health` → `{"status":"ok","timestamp":"..."}`
- `/health/db` → `{"status":"ok","database":"connected"}`

- [ ] **Step 8: Stop server (Ctrl+C) & commit**

```bash
git add apps/api/src
git commit -m "feat(api): fastify server bootstrap with health endpoints"
```

---

## Task 6: Auth Routes (Login, Logout, Session)

**Files:**
- Create: `apps/api/src/plugins/auth.ts`
- Create: `apps/api/src/routes/auth.ts`
- Modify: `apps/api/src/server.ts`

- [ ] **Step 1: Create plugins/auth.ts**

```typescript
import jwt from "@fastify/jwt";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { env } from "../lib/env.js";

declare module "fastify" {
  interface FastifyInstance {
    requireAuth: (request: any, reply: any) => Promise<void>;
  }
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: { cookieName: "session", signed: false },
  });

  fastify.decorate("requireAuth", async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ error: "Unauthorized" });
    }
  });
};

export default fp(authPlugin, { name: "auth" });
```

- [ ] **Step 2: Create routes/auth.ts**

```typescript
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

  fastify.post("/auth/logout", { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const auth = request.headers.authorization;
    if (!auth) return reply.code(401).send({ error: "No token" });

    const token = auth.replace("Bearer ", "");
    await fastify.prisma.session.deleteMany({ where: { token } });
    return { ok: true };
  });

  fastify.get("/auth/me", { preHandler: [fastify.requireAuth] }, async (request) => {
    const payload = request.user as { userId: string };
    const user = await fastify.prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, name: true, role: true },
    });
    return { user };
  });
};

export default authRoutes;
```

- [ ] **Step 3: Add bcryptjs dep**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm add bcryptjs
pnpm add -D @types/bcryptjs
```

- [ ] **Step 4: Modify server.ts to register auth**

Edit `apps/api/src/server.ts`, replace with:

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger,
  });

  await app.register(cors, {
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
    credentials: true,
  });

  await app.register(prismaPlugin);
  await app.register(authPlugin);
  await app.register(healthRoutes);
  await app.register(authRoutes);

  return app;
}
```

- [ ] **Step 5: Create seed user (test only)**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm prisma studio
```

In Prisma Studio, manually create user:
- email: `admin@threadwave.local`
- passwordHash: bcrypt hash of `changeme123` (generate via `pnpm exec node -e "console.log(require('bcryptjs').hashSync('changeme123', 10))"`)
- name: `Admin`
- role: `admin`
- active: `true`

- [ ] **Step 6: Test login flow**

```bash
pnpm dev
```

In another terminal:
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@threadwave.local","password":"changeme123"}'
```

Expected: `{"token":"...","user":{...}}`

```bash
TOKEN="<paste-token-here>"
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/auth/me
```

Expected: `{"user":{...}}`

- [ ] **Step 7: Commit**

```bash
git add apps/api
git commit -m "feat(api): auth routes with JWT + session tracking"
```

---

## Task 7: Settings Routes

**Files:**
- Create: `apps/api/src/routes/settings.ts`
- Modify: `apps/api/src/server.ts`

- [ ] **Step 1: Create routes/settings.ts**

```typescript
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
          data: DEFAULT_BRAND_SETTINGS,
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
      const updated = await fastify.prisma.brandSettings.upsert({
        where: { id: existing?.id ?? "__new__" },
        create: { ...DEFAULT_BRAND_SETTINGS, ...parsed.data, updatedBy: payload.userId },
        update: { ...parsed.data, updatedBy: payload.userId },
      });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "settings_changed",
          actor: payload.userId,
          target: "brand_settings",
          payload: parsed.data as any,
        },
      });

      return updated;
    }
  );
};

export default settingsRoutes;
```

- [ ] **Step 2: Modify server.ts**

Edit `apps/api/src/server.ts`, add the import and register. Replace with:

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import settingsRoutes from "./routes/settings.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger,
  });

  await app.register(cors, {
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
    credentials: true,
  });

  await app.register(prismaPlugin);
  await app.register(authPlugin);
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(settingsRoutes);

  return app;
}
```

- [ ] **Step 3: Test settings endpoint**

```bash
pnpm dev
```

In another terminal:
```bash
TOKEN="<paste-token-here>"
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/settings
```

Expected: Returns default settings object.

```bash
curl -X PATCH -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"brandName":"POIPOI Test","toneOfVoice":"playful"}' \
  http://localhost:3001/settings
```

Expected: Updated settings returned.

- [ ] **Step 4: Commit**

```bash
git add apps/api
git commit -m "feat(api): settings routes with default brand config"
```

---

## Task 8: Compliance Event Logging

**Files:**
- Create: `apps/api/src/routes/compliance.ts`
- Modify: `apps/api/src/server.ts`

- [ ] **Step 1: Create routes/compliance.ts**

```typescript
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
    async (request) => {
      const parsed = listSchema.safeParse(request.query);
      if (!parsed.success) {
        return { error: parsed.error.flatten() };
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
    async (request) => {
      const body = z.object({ reason: z.string().min(1) }).safeParse(request.body);
      if (!body.success) {
        return { error: "Reason required" };
      }

      const payload = request.user as { userId: string };
      const ks = await fastify.prisma.killSwitch.upsert({
        where: { id: "global" },
        create: {
          id: "global",
          active: true,
          reason: body.data.reason,
          activatedBy: payload.userId,
          activatedAt: new Date(),
        },
        update: {
          active: true,
          reason: body.data.reason,
          activatedBy: payload.userId,
          activatedAt: new Date(),
          deactivatedAt: null,
        },
      });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "kill_switch_activated",
          actor: payload.userId,
          target: "global",
          payload: { reason: body.data.reason } as any,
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
      const ks = await fastify.prisma.killSwitch.upsert({
        where: { id: "global" },
        create: { id: "global", active: false, deactivatedAt: new Date() },
        update: { active: false, deactivatedAt: new Date() },
      });

      await fastify.prisma.complianceEvent.create({
        data: {
          type: "kill_switch_activated",
          actor: payload.userId,
          target: "global",
          payload: { action: "deactivated" } as any,
        },
      });

      return ks;
    }
  );
};

export default complianceRoutes;
```

- [ ] **Step 2: Modify server.ts**

Edit `apps/api/src/server.ts`, add the import and register. Replace with:

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import settingsRoutes from "./routes/settings.js";
import complianceRoutes from "./routes/compliance.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger,
  });

  await app.register(cors, {
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
    credentials: true,
  });

  await app.register(prismaPlugin);
  await app.register(authPlugin);
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(settingsRoutes);
  await app.register(complianceRoutes);

  return app;
}
```

- [ ] **Step 3: Test compliance routes**

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/compliance/events
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/compliance/kill-switch
curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"reason":"testing"}' \
  http://localhost:3001/compliance/kill-switch/activate
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/compliance/kill-switch
```

Expected: kill switch object returned with `active: true` after activation.

- [ ] **Step 4: Commit**

```bash
git add apps/api
git commit -m "feat(api): compliance event log + kill switch endpoints"
```

---

## Task 9: Next.js Dashboard Bootstrap

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.js`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/postcss.config.js`
- Create: `apps/web/app/layout.tsx`
- Create: `apps/web/app/page.tsx`
- Create: `apps/web/app/globals.css`
- Create: `apps/web/lib/api.ts`

- [ ] **Step 1: Create apps/web/package.json**

```json
{
  "name": "@threadwave/web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@threadwave/shared": "workspace:*",
    "next": "14.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "swr": "^2.2.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.3.0"
  }
}
```

- [ ] **Step 2: Create apps/web/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "preserve",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "noEmit": true,
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create apps/web/next.config.js**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@threadwave/shared"],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
```

- [ ] **Step 4: Create apps/web/tailwind.config.ts**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#3FA9F5",
          dark: "#2E89D6",
        },
        danger: "#E63A8E",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 5: Create apps/web/postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 6: Create apps/web/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 234 246 255;
  --foreground: 31 41 55;
}

body {
  background: rgb(var(--background));
  color: rgb(var(--foreground));
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
```

- [ ] **Step 7: Create apps/web/app/layout.tsx**

```typescript
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Threadwave Dashboard",
  description: "KOC network + AI brand assistant",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 8: Create apps/web/app/page.tsx**

```typescript
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <h1 className="text-3xl font-bold text-brand mb-2">Threadwave</h1>
        <p className="text-gray-600 mb-6">KOC network + AI brand assistant untuk Threads.</p>
        <Link
          href="/login"
          className="inline-block bg-brand text-white px-6 py-2 rounded-lg hover:bg-brand-dark"
        >
          Login ke Dashboard
        </Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 9: Create apps/web/lib/api.ts**

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new ApiError(error.error || "Request failed", res.status);
  }
  return res.json();
}
```

- [ ] **Step 10: Install & run**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm install
pnpm dev
```

Expected: Next.js dev server on http://localhost:3000

- [ ] **Step 11: Commit**

```bash
git add apps/web
git commit -m "feat(web): next.js dashboard bootstrap with landing page"
```

---

## Task 10: Login Page

**Files:**
- Create: `apps/web/app/login/page.tsx`
- Create: `apps/web/app/(dashboard)/layout.tsx`
- Create: `apps/web/app/(dashboard)/page.tsx`
- Create: `apps/web/components/auth/login-form.tsx`
- Create: `apps/web/components/shell/sidebar.tsx`
- Create: `apps/web/components/shell/kill-switch.tsx`
- Create: `apps/web/lib/auth.ts`

- [ ] **Step 1: Create lib/auth.ts**

```typescript
"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  user: { id: string; email: string; name: string; role: string } | null;
  setAuth: (token: string, user: any) => void;
  clear: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      clear: () => set({ token: null, user: null }),
    }),
    { name: "threadwave-auth" }
  )
);
```

- [ ] **Step 2: Install zustand**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm add zustand
```

- [ ] **Step 3: Create components/auth/login-form.tsx**

```typescript
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: any }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setAuth(res.token, res.user);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError("Login gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-brand text-white py-2 rounded-lg hover:bg-brand-dark disabled:opacity-50"
      >
        {loading ? "Loading..." : "Login"}
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Create app/login/page.tsx**

```typescript
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-brand mb-6 text-center">Login</h1>
        <LoginForm />
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Create components/shell/sidebar.tsx**

```typescript
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/settings", label: "Settings" },
  { href: "/dashboard/compliance", label: "Compliance" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-60 bg-white border-r border-gray-200 p-4">
      <h2 className="text-xl font-bold text-brand mb-6 px-2">Threadwave</h2>
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-3 py-2 rounded-lg text-sm ${
                active ? "bg-brand text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
```

- [ ] **Step 6: Create components/shell/kill-switch.tsx**

```typescript
"use client";
import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function KillSwitch() {
  const token = useAuth((s) => s.token);
  const [status, setStatus] = useState<{ active: boolean; reason?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function check() {
    if (!token) return;
    const res = await apiFetch<{ active: boolean; reason?: string }>(
      "/compliance/kill-switch",
      {},
      token
    );
    setStatus(res);
  }

  async function activate() {
    if (!token) return;
    const reason = prompt("Alasan aktivasi kill switch?");
    if (!reason) return;
    setLoading(true);
    try {
      await apiFetch(
        "/compliance/kill-switch/activate",
        { method: "POST", body: JSON.stringify({ reason }) },
        token
      );
      await check();
    } catch (err) {
      if (err instanceof ApiError) alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deactivate() {
    if (!token) return;
    setLoading(true);
    try {
      await apiFetch(
        "/compliance/kill-switch/deactivate",
        { method: "POST" },
        token
      );
      await check();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Kill Switch</h3>
          <p className="text-xs text-gray-500">
            Status: {status ? (status.active ? "🔴 ACTIVE" : "🟢 Inactive") : "—"}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={check} className="text-xs px-3 py-1 bg-gray-100 rounded">
            Check
          </button>
          {status?.active ? (
            <button
              onClick={deactivate}
              disabled={loading}
              className="text-xs px-3 py-1 bg-green-500 text-white rounded"
            >
              Deactivate
            </button>
          ) : (
            <button
              onClick={activate}
              disabled={loading}
              className="text-xs px-3 py-1 bg-red-500 text-white rounded"
            >
              Activate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Create app/(dashboard)/layout.tsx**

```typescript
import { Sidebar } from "@/components/shell/sidebar";
import { KillSwitch } from "@/components/shell/kill-switch";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 p-6">
        <div className="mb-6">
          <KillSwitch />
        </div>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 8: Create app/(dashboard)/page.tsx**

```typescript
"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function DashboardPage() {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const router = useRouter();

  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Overview</h1>
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
        <p className="text-xs text-gray-500 mt-1">Role: {user?.role}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 9: Create app/(dashboard)/settings/page.tsx**

```typescript
"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Settings {
  brandName: string;
  threadsHandle: string;
  toneOfVoice: string;
  disclosureTag: string;
  bannedKeywords: string[];
}

export default function SettingsPage() {
  const token = useAuth((s) => s.token);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    apiFetch<Settings>("/settings", {}, token).then(setSettings);
  }, [token]);

  async function save() {
    if (!token || !settings) return;
    setSaving(true);
    try {
      const updated = await apiFetch<Settings>(
        "/settings",
        { method: "PATCH", body: JSON.stringify(settings) },
        token
      );
      setSettings(updated);
      alert("Settings saved");
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Brand Settings</h1>
      <div className="bg-white rounded-lg p-6 border border-gray-200 space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium mb-1">Brand Name</label>
          <input
            value={settings.brandName}
            onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Threads Handle</label>
          <input
            value={settings.threadsHandle}
            onChange={(e) => setSettings({ ...settings, threadsHandle: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tone of Voice</label>
          <textarea
            value={settings.toneOfVoice}
            onChange={(e) => setSettings({ ...settings, toneOfVoice: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
            rows={3}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Disclosure Tag</label>
          <input
            value={settings.disclosureTag}
            onChange={(e) => setSettings({ ...settings, disclosureTag: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="bg-brand text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 10: Create app/(dashboard)/compliance/page.tsx**

```typescript
"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface ComplianceEvent {
  id: string;
  type: string;
  actor: string;
  target: string | null;
  createdAt: string;
}

export default function CompliancePage() {
  const token = useAuth((s) => s.token);
  const [events, setEvents] = useState<ComplianceEvent[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!token) return;
    const url = filter ? `/compliance/events?type=${filter}` : "/compliance/events";
    apiFetch<{ events: ComplianceEvent[] }>(url, {}, token).then((d) => setEvents(d.events));
  }, [token, filter]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Compliance Log</h1>
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <div className="mb-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">All types</option>
            <option value="settings_changed">Settings Changed</option>
            <option value="kill_switch_activated">Kill Switch</option>
            <option value="auto_post">Auto Post</option>
            <option value="manual_post">Manual Post</option>
          </select>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2">Time</th>
              <th className="text-left p-2">Type</th>
              <th className="text-left p-2">Actor</th>
              <th className="text-left p-2">Target</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="p-2 text-gray-600">{new Date(e.createdAt).toLocaleString()}</td>
                <td className="p-2 font-mono text-xs">{e.type}</td>
                <td className="p-2 text-xs">{e.actor}</td>
                <td className="p-2 text-xs text-gray-500">{e.target ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 11: Test full flow**

Make sure API is running in another terminal (`pnpm dev` in `apps/api`).

In `apps/web`:
```bash
pnpm dev
```

Open http://localhost:3000
- Login with `admin@threadwave.local` / `changeme123`
- Should redirect to /dashboard
- Click Settings, edit, save → should persist
- Click Compliance → should show at least 1 event (the settings_changed)
- Click "Activate" on Kill Switch → status should change to ACTIVE

- [ ] **Step 12: Commit**

```bash
git add apps/web
git commit -m "feat(web): login, dashboard shell, settings + compliance UI + kill switch"
```

---

## Task 11: Compliance Documentation

**Files:**
- Create: `docs/compliance/SOP.md`
- Create: `docs/compliance/disclosure-template.md`
- Create: `docs/compliance/banned-keywords.md`

- [ ] **Step 1: Create docs/compliance/SOP.md**

```markdown
# Threadwave Compliance SOP

## Overview

This SOP (Standard Operating Procedure) governs all automated and human-mediated activity on the Threadwave platform. It is binding for all KOC, brand managers, and operators.

## Core principles

1. **All KOC accounts are real, verified human accounts.** No fake accounts, no AI-generated personas, no purchased followers.
2. **All paid content must be disclosed.** Use `#ad #sponsored` or equivalent per UU Perlindungan Konsumen.
3. **No coordinated fake engagement.** No bulk liking/commenting from multiple accounts within 5 minutes.
4. **No medical, legal, or financial claims** unless pre-approved by legal team.
5. **No negative attacks on competitors.** KOC may praise POIPOI without disparaging others.
6. **Right of refusal.** KOC may decline any brief they find off-brand.
7. **Minors (under 18) require parental consent** before participating in any paid campaign.

## Approval workflow

- **New KOC** (first 10 posts): All content requires admin review.
- **Trusted KOC** (10+ approved posts, 4.5+ rating): Auto-approved for routine content (comments, simple posts).
- **Sensitive content** (complaints, claims, partnerships): Always requires human review.

## Rate limits

- Max 50 auto-actions per KOC per day
- Min 5 minutes between actions, max 45 minutes (random jitter)
- Brand account: Max 10 posts per day

## Kill switch

A global kill switch can be activated by any admin. While active:
- All auto-paused
- All scheduled actions cancelled
- Brand account goes into "read-only" mode
- Activation must be logged with reason in compliance log

## Incident response

If a KOC account is banned by Threads:
1. Deactivate KOC from dashboard
2. Move all their pending briefs to other KOC in same cluster
3. Document incident in compliance log
4. If 3+ accounts banned in 24h, activate global kill switch

## Audit

Compliance log is immutable. All settings changes, posts, and admin actions are recorded with actor + timestamp + payload.

## Quarterly review

Every quarter, review:
- KOC performance vs ToS compliance
- Any Threads warnings/reports
- Update banned keywords list
- Update disclosure templates
```

- [ ] **Step 2: Create docs/compliance/disclosure-template.md**

```markdown
# Disclosure Templates

## Bahasa Indonesia

### Generic post disclosure
"Postingan ini kerja sama dengan @poipoi.id #ad #sponsored"

### Story/reel disclosure
"Paid partnership dengan @poipoi.id"

### Long-form caption
"""
[Konten utama...]

—
Postingan ini merupakan kerja sama berbayar dengan POIPOI. Opini di bawah ini adalah pendapat pribadi saya.
#ad #sponsored #poipoi
"""

## English

### Generic
"This post is a paid partnership with @poipoi.id #ad #sponsored"

### Long-form
"""
[Main content...]

—
This is a paid partnership with POIPOI. Opinions are my own.
#ad #sponsored #poipoi
"""

## Placement rules

- Disclosure must appear in first 2 lines of caption (above fold)
- For reels/stories: visible in first 3 seconds
- Never bury in hashtags only
- Never use only "thanks to brand" without explicit #ad

## What NOT to use as disclosure

- "Thanks to POIPOI for the snacks" (not explicit)
- Only emoji (not sufficient)
- "Gifted" (only OK if no monetary payment, but be explicit)
- Buried in 30 hashtags
```

- [ ] **Step 3: Create docs/compliance/banned-keywords.md**

```markdown
# Banned Keywords

These keywords MUST NOT appear in any KOC post or AI-generated content without explicit legal pre-approval.

## Medical claims (absolute ban)

- "menyembuhkan", "mengobati", "menyembuh", "obat", "cure", "heal"
- "dijamin sembuh", "garansi sembuh", "100% sembuh"
- "dokter rekomendasikan" (unless verified)
- "teruji klinis menyembuhkan" (only if true + verified)

## Absolute / extreme claims

- "terbaik di dunia", "best in the world", "paling enak sedunia"
- "nomor 1", "no.1" (unless verified by data + approved)
- "100% aman", "pasti aman", "sama sekali tidak berisiko"

## Competitor disparagement

- Any direct name of competitor products (negative)
- "lebih baik dari [brand lain]", "beda dengan [brand lain] yang…"

## Allergen mislabeling (POIPOI has gluten/dairy)

- "bebas gluten" (unless verified formulation)
- "non-dairy" (POIPOI has dairy in Milky variant)
- "vegan" (not applicable)

## Age inappropriate

- "untuk bayi" (POIPOI is for 6+ years)
- "untuk newborn" (never)

## Financial claims

- "pasti cuan", "pasti untung besar", "bebas rugi"
- "ROI 1000%"

## How to handle

When AI draft contains any of these:
1. Block post automatically
2. Notify admin via dashboard
3. Suggest alternative wording (in disclosure template)
4. Log to compliance event
```

- [ ] **Step 4: Commit**

```bash
git add docs/compliance
git commit -m "docs: compliance SOP, disclosure templates, banned keywords"
```

---

## Task 12: AI Prompt Library (Stubs)

**Files:**
- Create: `docs/ai-prompts/README.md`
- Create: `docs/ai-prompts/draft-generator.ts`
- Create: `docs/ai-prompts/sentiment-analyzer.ts`
- Create: `docs/ai-prompts/tone-adapter.ts`

- [ ] **Step 1: Create docs/ai-prompts/README.md**

```markdown
# AI Prompt Library

This is the canonical source of all AI prompts used by Threadwave. All prompts follow consistent format with version + last-tested date.

## Structure

Each prompt file exports:
- `systemPrompt: string` - the system message
- `userPromptTemplate: (vars) => string` - the user message template
- `version: string` - semver
- `lastTested: string` - ISO date

## Usage in code

```typescript
import { draftGenerator } from "@threadwave/ai-prompts";

const result = await openai.chat.completions.create({
  model: "gpt-4-turbo",
  messages: [
    { role: "system", content: draftGenerator.systemPrompt },
    { role: "user", content: draftGenerator.userPromptTemplate({ brief, persona }) },
  ],
});
```

## Testing

Each prompt must be tested against golden set of 20 inputs before being deployed to production. See `tests/prompts/` (added in Phase 1).
```

- [ ] **Step 2: Create draft-generator.ts (stub for Phase 0)**

```typescript
/**
 * Draft Generator Prompt - Phase 0 Stub
 *
 * Full implementation in Phase 1 with golden test set.
 * For now, basic prompt that demonstrates structure.
 */

export const draftGenerator = {
  systemPrompt: `You are a social media copywriter for the brand POIPOI.

Brand voice: Playful for children, educational for parents. Hybrid.
Always include disclosure tag in first 2 lines.
Never use banned keywords (see compliance list).
Generate 3 variations: short, medium, long.

Output format: JSON array of 3 strings.`,

  userPromptTemplate: ({ brief, persona }: { brief: string; persona: string }) => `
Brief: ${brief}
Persona: ${persona}

Generate 3 caption variations matching this persona.
`,

  version: "0.1.0",
  lastTested: "2026-10-16",
};
```

- [ ] **Step 3: Create sentiment-analyzer.ts (stub)**

```typescript
/**
 * Sentiment Analyzer Prompt - Phase 0 Stub
 */

export const sentimentAnalyzer = {
  systemPrompt: `You are a sentiment classifier for Indonesian social media posts.

Classify into: positive, neutral, negative.
For negative, also output category: complaint, criticism, spam, irrelevant.
Output format: JSON { sentiment, category, confidence }`,

  userPromptTemplate: ({ text }: { text: string }) => `
Post: ${text}

Classify sentiment and category.
`,

  version: "0.1.0",
  lastTested: "2026-10-16",
};
```

- [ ] **Step 4: Create tone-adapter.ts (stub)**

```typescript
/**
 * Tone Adapter Prompt - Phase 0 Stub
 *
 * Adapts a generic draft to a specific KOC's historical tone.
 */

export const toneAdapter = {
  systemPrompt: `You adapt marketing copy to match a specific person's natural writing style.

Study the example posts provided. Match:
- Capitalization habits
- Emoji usage
- Slang / abbreviations
- Sentence length
- Common typos (keep them if authentic)

Output: adapted caption only, no explanations.`,

  userPromptTemplate: ({
    draft,
    examplePosts,
  }: {
    draft: string;
    examplePosts: string[];
  }) => `
Draft to adapt: ${draft}

Example posts from this person (style reference):
${examplePosts.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Adapt the draft to match this style.
`,

  version: "0.1.0",
  lastTested: "2026-10-16",
};
```

- [ ] **Step 5: Commit**

```bash
git add docs/ai-prompts
git commit -m "docs: AI prompt library stubs (full impl in Phase 1)"
```

---

## Task 13: Worker App Bootstrap

**Files:**
- Create: `apps/worker/package.json`
- Create: `apps/worker/tsconfig.json`
- Create: `apps/worker/src/index.ts`
- Create: `apps/worker/src/queues.ts`

- [ ] **Step 1: Create apps/worker/package.json**

```json
{
  "name": "@threadwave/worker",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@prisma/client": "^5.10.0",
    "@threadwave/shared": "workspace:*",
    "bullmq": "^5.4.0",
    "dotenv": "^16.3.0",
    "ioredis": "^5.3.0",
    "pino": "^8.17.0"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "tsx": "^4.7.0",
    "typescript": "^5.3.0"
  }
}
```

- [ ] **Step 2: Create apps/worker/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src/**/*"]
}
```

- [ ] **Step 3: Create src/queues.ts**

```typescript
import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export const queues = {
  // Phase 0: empty. Phase 1 will add: briefDistribution, postScheduled, contentModeration
};

export type QueueName = keyof typeof queues;

export function getQueue(name: QueueName): Queue {
  return queues[name];
}

export { connection };
```

- [ ] **Step 4: Create src/index.ts**

```typescript
import { logger } from "./logger.js";
import { connection } from "./queues.js";

async function main() {
  await connection.ping();
  logger.info("Threadwave worker connected to Redis. No jobs registered yet (Phase 0).");

  // Phase 1+ will register job workers here:
  // new Worker("briefDistribution", processBriefDistribution, { connection });
  // new Worker("postScheduled", processPostScheduled, { connection });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 5: Create src/logger.ts**

```typescript
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport:
    process.env.NODE_ENV === "development"
      ? { target: "pino-pretty", options: { colorize: true } }
      : undefined,
});
```

- [ ] **Step 6: Test worker boots**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/worker
cp ../api/.env .env
pnpm install
pnpm dev
```

Expected: `Threadwave worker connected to Redis. No jobs registered yet (Phase 0).`

Stop with Ctrl+C.

- [ ] **Step 7: Commit**

```bash
git add apps/worker
git commit -m "feat(worker): bootstrap with redis connection, no jobs (Phase 0)"
```

---

## Task 14: Integration Test (End-to-End)

**Files:**
- Create: `apps/api/tests/integration/foundation.test.ts`

- [ ] **Step 1: Create apps/api/tests/integration/foundation.test.ts**

```typescript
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
```

- [ ] **Step 2: Add vitest config to apps/api**

Create `apps/api/vitest.config.ts`:

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
  },
});
```

- [ ] **Step 3: Create tests/setup.ts**

```typescript
import dotenv from "dotenv";
dotenv.config();

process.env.NODE_ENV = "test";
```

- [ ] **Step 4: Run tests**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm test
```

Expected: All 8 tests pass.

- [ ] **Step 5: Commit**

```bash
git add apps/api
git commit -m "test(api): end-to-end integration test for foundation"
```

---

## Task 15: README & Final Verification

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Replace README.md with full setup guide**

```markdown
# Threadwave

KOC network (10.000 manusia nyata) + AI brand assistant untuk Threads.

**Phase:** 0 — Foundation Engine
**Spec:** [docs/superpowers/specs/2026-10-16-threadwave-design.md](docs/superpowers/specs/2026-10-16-threadwave-design.md)
**Plan:** [docs/superpowers/plans/2026-10-16-threadwave-phase0-foundation.md](docs/superpowers/plans/2026-10-16-threadwave-phase0-foundation.md)

## Stack

- **Frontend:** Next.js 14, TypeScript, TailwindCSS
- **Backend:** Fastify, Prisma, PostgreSQL
- **Queue:** BullMQ, Redis
- **AI:** OpenAI + Anthropic SDK (used in Phase 1+)
- **Monorepo:** pnpm workspaces, Turborepo

## Setup

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker + Docker Compose

### First-time setup

\`\`\`bash
git clone <repo>
cd threadwave

# Install dependencies
pnpm install

# Start database + redis
docker compose up -d

# Setup database
cd apps/api
cp .env.example .env
pnpm prisma migrate dev
pnpm exec node -e "console.log(require('bcryptjs').hashSync('changeme123', 10))"
# Copy the hash, then use Prisma Studio to create user:
#   email: admin@threadwave.local
#   passwordHash: <paste hash>
#   name: Admin
#   role: admin
#   active: true
pnpm prisma studio

# Start all apps
cd ../..
pnpm dev
\`\`\`

### URLs

- Web: http://localhost:3000
- API: http://localhost:3001
- Prisma Studio: http://localhost:5555 (run `pnpm prisma studio` in apps/api)

### Default credentials (test only)

- Email: `admin@threadwave.local`
- Password: `changeme123`

## What works in Phase 0

✅ User authentication (login/logout/me)
✅ Brand settings (view/update with compliance logging)
✅ Compliance event log (all actions recorded)
✅ Kill switch (global on/off with reason)
✅ Next.js dashboard shell (sidebar, topbar)
✅ Basic settings UI
✅ Basic compliance log UI
✅ Worker app connected to Redis (no jobs yet)

## What comes in Phase 1+

- KOC recruitment, verification, segmentation (100 KOC pilot)
- Brief center + AI draft generator
- Approval queue + tone adapter
- AI brand assistant (mention monitor, auto-reply)
- Threads API integration

See spec for full roadmap.

## Project structure

\`\`\`
threadwave/
├── apps/
│   ├── web/        # Next.js dashboard
│   ├── api/        # Fastify backend
│   └── worker/     # Background job processor
├── packages/
│   └── shared/     # Shared TypeScript types
├── docs/
│   ├── compliance/  # SOP, disclosure templates, banned keywords
│   ├── ai-prompts/  # Prompt library
│   └── superpowers/
│       ├── specs/
│       └── plans/
└── docker-compose.yml
\`\`\`

## Commands

\`\`\`bash
pnpm dev          # Run all apps in dev mode
pnpm build        # Build all apps
pnpm test         # Run all tests
pnpm typecheck    # Type check all apps
pnpm lint         # Lint all apps
\`\`\`

Per-app:
\`\`\`bash
cd apps/api
pnpm dev
pnpm test
pnpm prisma studio
pnpm prisma migrate dev
\`\`\`

## License

Internal — POIPOI Brand & Marketing.
\`\`\`

- [ ] **Step 2: Final verification — start everything**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
docker compose up -d
cd apps/api && pnpm dev &
cd apps/web && pnpm dev &
cd apps/worker && pnpm dev &
```

- [ ] **Step 3: Manual smoke test**

1. Open http://localhost:3000 → should show landing
2. Click "Login ke Dashboard" → /login
3. Login with `admin@threadwave.local` / `changeme123`
4. Should land on /dashboard → "Welcome, Admin"
5. Click Settings → edit brand name → Save → should show "Settings saved"
6. Click Compliance → should show at least 1 event (settings_changed)
7. Click "Activate" on Kill Switch → confirm → status should turn red
8. Click Compliance again → should show new kill_switch_activated event

All should work without errors.

- [ ] **Step 4: Run full test suite**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
pnpm test
```

Expected: All tests pass in all apps.

- [ ] **Step 5: Final commit**

```bash
git add README.md
git commit -m "docs: comprehensive README for Phase 0 setup"
```

Expected: Clean working tree, all 15 tasks completed.

---

## Done! Phase 0 complete.

**Delivered:**
- ✅ Monorepo (pnpm + turbo)
- ✅ Shared types package
- ✅ PostgreSQL schema (users, sessions, brand settings, compliance events, kill switch)
- ✅ Fastify API with auth, settings, compliance endpoints
- ✅ JWT-based authentication
- ✅ Compliance event logging on all sensitive actions
- ✅ Global kill switch with reason tracking
- ✅ Next.js dashboard with login, settings UI, compliance log UI
- ✅ Compliance documentation (SOP, disclosure templates, banned keywords)
- ✅ AI prompt library stubs (full impl in Phase 1)
- ✅ Worker app (Redis-connected, no jobs yet)
- ✅ Integration test (8 tests, all pass)
- ✅ Full README

**Next:** Phase 1 — KOC recruitment + brief system + AI assistant
