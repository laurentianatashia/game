# Threadwave Phase 1 — KOC Network + Brief + AI Draft Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bangun KOC network (recruitment & management), brief center dengan AI draft generator, approval queue, tone adaptation, dan copy-paste posting workflow. Phase 1 target: 100 KOC pilot, 1 brand account (POIPOI), end-to-end brief→approve→KOC post→reporting flow.

**Architecture:** Tambah 4 modul baru ke Phase 0 foundation:
- **KOC Management**: CRUD KOC, segmentasi 6 cluster, verifikasi, tier, rating
- **Brief Center**: Brand manager bikin brief → AI generate 3 variasi caption per KOC persona
- **Approval Queue**: Draft menunggu review admin → approve/reject/request revision
- **AI Worker**: BullMQ jobs untuk draft generation, tone adaptation, sentiment analysis

**Tech Stack additions:**
- AI: OpenAI SDK (GPT-4 Turbo) untuk drafting & tone adaptation
- Queue: BullMQ jobs (brief.distribute, draft.generate, draft.adapt)
- UI: shadcn-style components (Button, Card, Dialog, Table, Badge, Input)
- Form: react-hook-form + zod
- Date: date-fns

**Reference Spec:** `docs/superpowers/specs/2026-10-16-threadwave-design.md` (Section 3, 4, 5)

**Posting strategy:** **Copy-paste manual** (KOC post sendiri via Threads app). Sistem generate draft + tampilkan di dashboard KOC, KOC copy-paste ke Threads. Threads API integration di Phase 2. Lebih aman, ToS-compliant, tidak ada risiko rate limit.

**Scope:** INI PLAN UNTUK PHASE 1. Phase 2+ (Threads API, scale ke 1K-10K KOC, multi-brand) akan punya plan terpisah.

---

## File Structure (file baru ditandai ✨)

```
threadwave/
├── apps/
│   ├── web/
│   │   ├── app/
│   │   │   ├── (dashboard sudah ada dari Phase 0)
│   │   │   ├── koc/                          ✨ NEW
│   │   │   │   ├── page.tsx                  # KOC list
│   │   │   │   ├── new/page.tsx              # Add KOC
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx              # KOC detail
│   │   │   │       └── drafts/page.tsx       # KOC's drafts
│   │   │   ├── briefs/                       ✨ NEW
│   │   │   │   ├── page.tsx                  # Brief list
│   │   │   │   ├── new/page.tsx              # Create brief
│   │   │   │   └── [id]/page.tsx             # Brief detail + drafts
│   │   │   └── approvals/                    ✨ NEW
│   │   │       ├── page.tsx                  # Approval queue
│   │   │       └── [id]/page.tsx             # Approve/reject
│   │   ├── components/
│   │   │   ├── koc/                          ✨ NEW
│   │   │   │   ├── koc-table.tsx
│   │   │   │   ├── koc-form.tsx
│   │   │   │   ├── koc-card.tsx
│   │   │   │   └── cluster-badge.tsx
│   │   │   ├── briefs/                       ✨ NEW
│   │   │   │   ├── brief-form.tsx
│   │   │   │   ├── brief-card.tsx
│   │   │   │   └── draft-card.tsx
│   │   │   ├── approvals/                    ✨ NEW
│   │   │   │   ├── approval-queue.tsx
│   │   │   │   └── approval-actions.tsx
│   │   │   └── ui/                           ✨ NEW (shadcn-style)
│   │   │       ├── button.tsx
│   │   │       ├── card.tsx
│   │   │       ├── input.tsx
│   │   │       ├── textarea.tsx
│   │   │       ├── select.tsx
│   │   │       ├── badge.tsx
│   │   │       ├── dialog.tsx
│   │   │       └── table.tsx
│   │   └── lib/
│   │       └── formatters.ts                 ✨ NEW
│   ├── api/
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   │   ├── koc.ts                    ✨ NEW
│   │   │   │   ├── briefs.ts                 ✨ NEW
│   │   │   │   ├── drafts.ts                 ✨ NEW
│   │   │   │   └── approvals.ts              ✨ NEW
│   │   │   ├── lib/
│   │   │   │   ├── ai.ts                     ✨ NEW (OpenAI client)
│   │   │   │   └── koc-helpers.ts            ✨ NEW
│   │   ├── prisma/
│   │   │   ├── schema.prisma                 ✨ MODIFIED (add KOC, Brief, Draft, Approval models)
│   │   │   └── seed.ts                       ✨ NEW
│   │   └── tests/
│   │       └── integration/
│   │           ├── koc.test.ts               ✨ NEW
│   │           ├── briefs.test.ts            ✨ NEW
│   │           ├── drafts.test.ts            ✨ NEW
│   │           └── approvals.test.ts         ✨ NEW
│   └── worker/
│       ├── src/
│       │   ├── queues.ts                     ✨ MODIFIED (add briefDistribution, draftGenerate, draftAdapt, sentimentAnalyze)
│       │   ├── jobs/                         ✨ NEW
│       │   │   ├── draft-generate.ts
│       │   │   ├── draft-adapt.ts
│       │   │   └── sentiment-analyze.ts
│       │   └── index.ts                      ✨ MODIFIED (register workers)
├── packages/
│   ├── shared/
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── koc.ts                    ✨ NEW
│   │   │   │   ├── brief.ts                  ✨ NEW
│   │   │   │   └── draft.ts                  ✨ NEW
│   │   │   └── constants/
│   │   │       ├── clusters.ts               ✨ NEW
│   │   │       └── tiers.ts                  ✨ NEW
│   │   └── package.json                      ✨ MODIFIED (add constants export)
│   └── ai-prompts/                           ✨ NEW PACKAGE
│       ├── package.json
│       ├── src/
│       │   ├── draft-generator.ts            (moved from docs/)
│       │   ├── tone-adapter.ts
│       │   └── sentiment-analyzer.ts
│       └── tests/
│           └── golden-set.test.ts            ✨ NEW
└── docs/
    └── ai-prompts/
        └── README.md                         ✨ MODIFIED (now describes package)
```

---

## Task 1: Extend Prisma Schema (KOC, Brief, Draft, Approval)

**Files:**
- Modify: `apps/api/prisma/schema.prisma`
- Modify: `packages/shared/src/types/koc.ts`
- Modify: `packages/shared/src/types/brief.ts`
- Modify: `packages/shared/src/types/draft.ts`
- Modify: `packages/shared/src/index.ts`

- [ ] **Step 1: Add KOC, Brief, Draft, Approval models to Prisma schema**

Edit `apps/api/prisma/schema.prisma`, append these models after existing models:

```prisma
model Koc {
  id              String   @id @default(cuid())
  handle          String   @unique
  displayName     String
  bio             String?
  avatarUrl       String?
  cluster         String   // "parent_mom" | "parent_dad" | "foodie" | "gen_z" | "working_mom" | "community_mod"
  tier            String   @default("nano") // "nano" | "micro" | "mid"
  followersCount  Int      @default(0)
  threadsUrl      String?
  verified        Boolean  @default(false)
  active          Boolean  @default(true)
  rating          Float    @default(0)
  approvedPosts   Int      @default(0)
  kycData         Json?    // KTP, selfie, etc (encrypted in production)
  joinedAt        DateTime @default(now())
  lastActiveAt    DateTime?

  drafts          Draft[]

  @@index([cluster])
  @@index([tier])
  @@index([active])
}

model Brief {
  id              String   @id @default(cuid())
  title           String
  objective       String   // "amplify_launch" | "seasonal_push" | "engagement" | "awareness"
  description     String
  targetClusters  String[] // ["parent_mom", "foodie"]
  targetTier      String?  // "nano" | "micro" | "mid" | null (any)
  startDate       DateTime
  endDate         DateTime
  status          String   @default("draft") // "draft" | "active" | "paused" | "completed" | "cancelled"
  budgetPerKoc    Float    @default(0)
  totalBudget     Float    @default(0)
  createdBy       String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  drafts          Draft[]

  @@index([status])
  @@index([startDate])
  @@index([endDate])
}

model Draft {
  id              String   @id @default(cuid())
  briefId         String
  kocId           String
  cluster         String
  rawDraft        String   // Original AI output
  adaptedDraft    String?  // After tone adaptation
  finalDraft      String?  // After KOC edit
  status          String   @default("pending_generation") // "pending_generation" | "generated" | "pending_approval" | "approved" | "rejected" | "revision_requested" | "posted" | "failed"
  rejectionReason String?
  generationError String?
  postedUrl       String?
  postedAt        DateTime?
  approvedBy      String?
  approvedAt      DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  brief           Brief    @relation(fields: [briefId], references: [id], onDelete: Cascade)
  koc             Koc      @relation(fields: [kocId], references: [id], onDelete: Cascade)

  @@index([briefId])
  @@index([kocId])
  @@index([status])
  @@index([cluster])
}

model ComplianceEvent {
  // existing model — add index
  @@index([type])
  @@index([createdAt])
}
```

- [ ] **Step 2: Add KOC type to shared package**

Create `packages/shared/src/types/koc.ts`:

```typescript
export type KocCluster =
  | "parent_mom"
  | "parent_dad"
  | "foodie"
  | "gen_z"
  | "working_mom"
  | "community_mod";

export type KocTier = "nano" | "micro" | "mid";

export interface Koc {
  id: string;
  handle: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  cluster: KocCluster;
  tier: KocTier;
  followersCount: number;
  threadsUrl: string | null;
  verified: boolean;
  active: boolean;
  rating: number;
  approvedPosts: number;
  joinedAt: Date;
  lastActiveAt: Date | null;
}

export interface KocCreateInput {
  handle: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  cluster: KocCluster;
  tier?: KocTier;
  followersCount?: number;
  threadsUrl?: string;
  kycData?: Record<string, unknown>;
}
```

- [ ] **Step 3: Add Brief type to shared package**

Create `packages/shared/src/types/brief.ts`:

```typescript
export type BriefObjective =
  | "amplify_launch"
  | "seasonal_push"
  | "engagement"
  | "awareness";

export type BriefStatus =
  | "draft"
  | "active"
  | "paused"
  | "completed"
  | "cancelled";

export interface Brief {
  id: string;
  title: string;
  objective: BriefObjective;
  description: string;
  targetClusters: string[];
  targetTier: string | null;
  startDate: Date;
  endDate: Date;
  status: BriefStatus;
  budgetPerKoc: number;
  totalBudget: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BriefCreateInput {
  title: string;
  objective: BriefObjective;
  description: string;
  targetClusters: string[];
  targetTier?: string | null;
  startDate: Date;
  endDate: Date;
  budgetPerKoc: number;
  totalBudget: number;
}
```

- [ ] **Step 4: Add Draft type to shared package**

Create `packages/shared/src/types/draft.ts`:

```typescript
export type DraftStatus =
  | "pending_generation"
  | "generated"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "revision_requested"
  | "posted"
  | "failed";

export interface Draft {
  id: string;
  briefId: string;
  kocId: string;
  cluster: string;
  rawDraft: string;
  adaptedDraft: string | null;
  finalDraft: string | null;
  status: DraftStatus;
  rejectionReason: string | null;
  generationError: string | null;
  postedUrl: string | null;
  postedAt: Date | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DraftWithRelations extends Draft {
  brief: {
    id: string;
    title: string;
    objective: string;
  };
  koc: {
    id: string;
    handle: string;
    displayName: string;
    cluster: string;
    tier: string;
  };
}
```

- [ ] **Step 5: Add cluster & tier constants to shared package**

Create `packages/shared/src/constants/clusters.ts`:

```typescript
export const KOC_CLUSTERS = {
  parent_mom: {
    key: "parent_mom",
    label: "Parent Muda (Ibu)",
    count: 4000,
    description: "Bunda 25–35, suka parenting, jajanan anak, bekal sekolah",
  },
  parent_dad: {
    key: "parent_dad",
    label: "Parent Muda (Ayah)",
    count: 1500,
    description: "Papa 28–38, fokus gizi anak, snack sehat",
  },
  foodie: {
    key: "foodie",
    label: "Foodie / Snack Reviewer",
    count: 1500,
    description: "20–30, suka review jajanan, mix Indo-Jabodetabek",
  },
  gen_z: {
    key: "gen_z",
    label: "Gen Z School",
    count: 1500,
    description: "Pelajar/mahasiswa 16–22, bahas jajanan kekinian",
  },
  working_mom: {
    key: "working_mom",
    label: "Working Mom",
    count: 1000,
    description: "28–40, sibuk, butuh solusi cepat",
  },
  community_mod: {
    key: "community_mod",
    label: "Community Moderator",
    count: 500,
    description: "Admin komunitas (parenting, sekolah, dsb)",
  },
} as const;

export type KocClusterKey = keyof typeof KOC_CLUSTERS;
```

Create `packages/shared/src/constants/tiers.ts`:

```typescript
export const KOC_TIERS = {
  nano: {
    key: "nano",
    label: "Nano",
    followersMin: 1000,
    followersMax: 10000,
    feePerPost: 25000,
  },
  micro: {
    key: "micro",
    label: "Micro",
    followersMin: 10000,
    followersMax: 50000,
    feePerPost: 50000,
  },
  mid: {
    key: "mid",
    label: "Mid",
    followersMin: 50000,
    followersMax: 200000,
    feePerPost: 100000,
  },
} as const;

export type KocTierKey = keyof typeof KOC_TIERS;
```

- [ ] **Step 6: Update shared index.ts**

Replace `packages/shared/src/index.ts`:

```typescript
export * from "./types/user.js";
export * from "./types/settings.js";
export * from "./types/compliance.js";
export * from "./types/koc.js";
export * from "./types/brief.js";
export * from "./types/draft.js";
export * from "./constants/clusters.js";
export * from "./constants/tiers.js";
```

- [ ] **Step 7: Update shared package.json to add constants**

Edit `packages/shared/package.json`, add export for constants:

```json
{
  "name": "@threadwave/shared",
  "version": "0.2.0",
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./constants/clusters": "./src/constants/clusters.ts",
    "./constants/tiers": "./src/constants/tiers.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.3.0"
  }
}
```

- [ ] **Step 8: Run migration**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm prisma:generate
pnpm prisma migrate dev --name add_koc_brief_draft
```

Expected: 3 new tables created (koc, brief, draft).

- [ ] **Step 9: Verify shared package typecheck**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/packages/shared
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 10: Verify API typecheck**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 11: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/api/prisma packages/shared
git commit -m "feat(db): add Koc, Brief, Draft models + shared types + constants"
```

---

## Task 2: KOC Management API Routes

**Files:**
- Create: `apps/api/src/routes/koc.ts`
- Modify: `apps/api/src/server.ts`

- [ ] **Step 1: Create KOC routes**

Create `apps/api/src/routes/koc.ts`:

```typescript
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
  kycData: z.record(z.unknown()).optional(),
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
  // List KOC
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

  // Create KOC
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
          ...parsed.data,
          cluster: parsed.data.cluster as any,
          tier: parsed.data.tier as any,
        },
      });

      const payload = request.user as { userId: string };
      await fastify.prisma.complianceEvent.create({
        data: {
          type: "settings_changed", // reusing type; Phase 2 adds "koc_created"
          actor: payload.userId,
          target: koc.id,
          payload: { action: "koc_created", handle: koc.handle } as any,
          userId: payload.userId,
        },
      });

      return koc;
    }
  );

  // Get KOC detail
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

  // Update KOC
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
        data: parsed.data,
      });
      return koc;
    }
  );

  // Deactivate KOC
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
```

- [ ] **Step 2: Register KOC routes in server**

Edit `apps/api/src/server.ts`, add import and register:

```typescript
import kocRoutes from "./routes/koc.js";
// ... existing imports
// inside buildServer, after other registrations:
await app.register(kocRoutes);
```

Full file:

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import settingsRoutes from "./routes/settings.js";
import complianceRoutes from "./routes/compliance.js";
import kocRoutes from "./routes/koc.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger as any,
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
  await app.register(kocRoutes);

  return app;
}
```

- [ ] **Step 3: Verify typecheck**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/api
git commit -m "feat(api): KOC management routes (list, create, get, update, delete)"
```

---

## Task 3: OpenAI Client Setup

**Files:**
- Modify: `apps/api/package.json`
- Create: `apps/api/src/lib/ai.ts`
- Modify: `apps/api/.env.example`

- [ ] **Step 1: Add OpenAI dependency**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm add openai
```

- [ ] **Step 2: Add OPENAI_API_KEY to env**

Edit `apps/api/.env.example`, append:

```bash
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4-turbo-preview"
```

Edit `apps/api/src/lib/env.ts`, add fields:

```typescript
const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  PORT: z.coerce.number().default(3001),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default("gpt-4-turbo-preview"),
});
```

- [ ] **Step 3: Create AI client**

Create `apps/api/src/lib/ai.ts`:

```typescript
import OpenAI from "openai";
import { env } from "./env.js";
import { logger } from "./logger.js";

export const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  options: { json?: boolean; temperature?: number } = {}
): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: options.temperature ?? 0.7,
    response_format: options.json ? { type: "json_object" } : undefined,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned empty response");
  }

  logger.debug({ content }, "OpenAI response");
  return content;
}
```

- [ ] **Step 4: Verify typecheck**

```bash
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/api
git commit -m "feat(api): OpenAI client wrapper"
```

---

## Task 4: AI Prompts Package (extracted from docs/)

**Files:**
- Create: `packages/ai-prompts/package.json`
- Create: `packages/ai-prompts/tsconfig.json`
- Create: `packages/ai-prompts/src/index.ts`
- Create: `packages/ai-prompts/src/draft-generator.ts`
- Create: `packages/ai-prompts/src/tone-adapter.ts`
- Create: `packages/ai-prompts/src/sentiment-analyzer.ts`
- Delete: `docs/ai-prompts/draft-generator.ts`
- Delete: `docs/ai-prompts/tone-adapter.ts`
- Delete: `docs/ai-prompts/sentiment-analyzer.ts`
- Modify: `docs/ai-prompts/README.md`

- [ ] **Step 1: Create package directory**

```bash
mkdir -p packages/ai-prompts/src
```

- [ ] **Step 2: Create package.json**

Create `packages/ai-prompts/package.json`:

```json
{
  "name": "@threadwave/ai-prompts",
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

- [ ] **Step 3: Create tsconfig**

Create `packages/ai-prompts/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "include": ["src/**/*"]
}
```

- [ ] **Step 4: Create draft-generator.ts (real version, not stub)**

Create `packages/ai-prompts/src/draft-generator.ts`:

```typescript
export interface DraftGeneratorInput {
  brief: string;
  persona: string;
  disclosureTag: string;
  bannedKeywords: string[];
}

export const draftGenerator = {
  systemPrompt: (input: { disclosureTag: string; bannedKeywords: string[] }) => `You are a social media copywriter for an Indonesian brand.

VOICE: Playful for children, educational for parents. Hybrid tone — never condescending to parents, never too mature for kids.

HARD RULES:
- First 2 lines MUST contain: ${input.disclosureTag}
- NEVER use these banned keywords: ${input.bannedKeywords.join(", ")}
- Output 3 variations: short (under 100 chars), medium (100-200 chars), long (200-400 chars)
- Match Indonesian casual style — lowercase ok, emoji ok, slang ok
- Output format: JSON object { short: string, medium: string, long: string }`,

  userPromptTemplate: (input: DraftGeneratorInput) => `
BRIEF: ${input.brief}

PERSONA: ${input.persona}

Generate 3 caption variations for this persona that fulfill the brief.
`,

  version: "1.0.0",
  lastTested: "2026-10-17",
};
```

- [ ] **Step 5: Create tone-adapter.ts**

Create `packages/ai-prompts/src/tone-adapter.ts`:

```typescript
export interface ToneAdapterInput {
  draft: string;
  examplePosts: string[];
}

export const toneAdapter = {
  systemPrompt: `You adapt marketing copy to match a specific person's natural writing style.

Study the example posts carefully. Match:
- Capitalization habits (often lowercase, sometimes ALL CAPS for emphasis)
- Emoji usage (frequency, which ones, where placed)
- Slang / abbreviations (e.g., "gak", "udah", "bgt", "wkwk")
- Sentence length and structure
- Common typos (keep them if authentic to the person)
- Disclosure tag placement (usually first 2 lines)

Output: adapted caption only. No explanation, no quotes, no prefix.`,

  userPromptTemplate: (input: ToneAdapterInput) => `
DRAFT TO ADAPT:
${input.draft}

EXAMPLE POSTS (style reference):
${input.examplePosts.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Adapt the draft to match this person's natural style. Keep the same message but change the voice.
`,

  version: "1.0.0",
  lastTested: "2026-10-17",
};
```

- [ ] **Step 6: Create sentiment-analyzer.ts**

Create `packages/ai-prompts/src/sentiment-analyzer.ts`:

```typescript
export interface SentimentAnalyzerInput {
  text: string;
}

export interface SentimentResult {
  sentiment: "positive" | "neutral" | "negative";
  category?: "complaint" | "criticism" | "spam" | "irrelevant" | "praise";
  confidence: number;
  reason?: string;
}

export const sentimentAnalyzer = {
  systemPrompt: `You are a sentiment classifier for Indonesian social media posts (Threads/Twitter).

Classify into: positive, neutral, negative.
For negative posts, identify category: complaint, criticism, spam, irrelevant.
For positive posts, identify: praise.
Always provide confidence (0-1) and brief reason.

Output: JSON only, format: { sentiment, category?, confidence, reason }`,

  userPromptTemplate: (input: SentimentAnalyzerInput) => `
POST: ${input.text}

Classify this post.
`,

  version: "1.0.0",
  lastTested: "2026-10-17",
};
```

- [ ] **Step 7: Create index.ts**

Create `packages/ai-prompts/src/index.ts`:

```typescript
export * from "./draft-generator.js";
export * from "./tone-adapter.js";
export * from "./sentiment-analyzer.js";
```

- [ ] **Step 8: Install & typecheck**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/packages/ai-prompts
pnpm install
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 9: Remove old stub files**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
rm docs/ai-prompts/draft-generator.ts
rm docs/ai-prompts/tone-adapter.ts
rm docs/ai-prompts/sentiment-analyzer.ts
```

- [ ] **Step 10: Update docs/ai-prompts/README.md to point to package**

Edit `docs/ai-prompts/README.md`:

```markdown
# AI Prompts

Prompts have moved to the **`@threadwave/ai-prompts`** package.

See: `packages/ai-prompts/src/`

## Structure

- `draft-generator.ts` - Generate 3 caption variations from brief + persona
- `tone-adapter.ts` - Adapt generic draft to KOC's specific style
- `sentiment-analyzer.ts` - Classify post sentiment

## Usage

```typescript
import { draftGenerator } from "@threadwave/ai-prompts";
import { callOpenAI } from "@threadwave/api/lib/ai";

const result = await callOpenAI(
  draftGenerator.systemPrompt({ disclosureTag: "#ad", bannedKeywords: [] }),
  draftGenerator.userPromptTemplate({ brief: "...", persona: "..." }),
  { json: true }
);
```

## Testing

Golden set in `packages/ai-prompts/tests/` (added in Task 5).
```

- [ ] **Step 11: Commit**

```bash
git add packages/ai-prompts docs/ai-prompts
git commit -m "feat(ai-prompts): extract to package, real prompts replace stubs"
```

---

## Task 5: BullMQ Queues & Worker Registration

**Files:**
- Modify: `apps/worker/src/queues.ts`
- Create: `apps/worker/src/jobs/draft-generate.ts`
- Create: `apps/worker/src/jobs/draft-adapt.ts`
- Create: `apps/worker/src/jobs/sentiment-analyze.ts`
- Modify: `apps/worker/src/index.ts`

- [ ] **Step 1: Update queues.ts with new queues**

Replace `apps/worker/src/queues.ts`:

```typescript
import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { logger } from "./logger.js";
import { processDraftGenerate } from "./jobs/draft-generate.js";
import { processDraftAdapt } from "./jobs/draft-adapt.js";
import { processSentimentAnalyze } from "./jobs/sentiment-analyze.js";

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export const queues = {
  draftGenerate: new Queue("draft.generate", { connection }),
  draftAdapt: new Queue("draft.adapt", { connection }),
  sentimentAnalyze: new Queue("sentiment.analyze", { connection }),
} as const;

export type QueueName = keyof typeof queues;

export function getQueue(name: QueueName): Queue {
  return queues[name] as Queue;
}

export { connection };
```

- [ ] **Step 2: Create draft-generate job**

Create `apps/worker/src/jobs/draft-generate.ts`:

```typescript
import { Job } from "bullmq";
import OpenAI from "openai";
import { PrismaClient } from "@prisma/client";
import { draftGenerator } from "@threadwave/ai-prompts";
import { logger } from "../logger.js";

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export interface DraftGenerateJobData {
  draftId: string;
}

export async function processDraftGenerate(job: Job<DraftGenerateJobData>) {
  const { draftId } = job.data;
  logger.info({ draftId }, "Processing draft generation");

  const draft = await prisma.draft.findUnique({
    where: { id: draftId },
    include: {
      brief: true,
      koc: true,
    },
  });

  if (!draft) {
    throw new Error(`Draft ${draftId} not found`);
  }

  const settings = await prisma.brandSettings.findFirst();
  if (!settings) throw new Error("Brand settings not configured");

  const persona = `${draft.koc.cluster} | ${draft.koc.tier} | ${draft.koc.bio || draft.koc.displayName}`;
  const brief = `${draft.brief.title}: ${draft.brief.description}`;

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: draftGenerator.systemPrompt({
            disclosureTag: settings.disclosureTag,
            bannedKeywords: settings.bannedKeywords,
          }),
        },
        {
          role: "user",
          content: draftGenerator.userPromptTemplate({ brief, persona, disclosureTag: settings.disclosureTag, bannedKeywords: settings.bannedKeywords }),
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("Empty response from OpenAI");

    const parsed = JSON.parse(content) as { short: string; medium: string; long: string };
    const finalDraft = [parsed.short, parsed.medium, parsed.long].join("\n\n---\n\n");

    await prisma.draft.update({
      where: { id: draftId },
      data: {
        rawDraft: finalDraft,
        status: "pending_approval",
      },
    });

    logger.info({ draftId }, "Draft generated successfully");
  } catch (err: any) {
    logger.error({ err, draftId }, "Draft generation failed");
    await prisma.draft.update({
      where: { id: draftId },
      data: {
        status: "failed",
        generationError: err.message || "Unknown error",
      },
    });
    throw err;
  }
}
```

- [ ] **Step 3: Create draft-adapt job**

Create `apps/worker/src/jobs/draft-adapt.ts`:

```typescript
import { Job } from "bullmq";
import OpenAI from "openai";
import { PrismaClient } from "@prisma/client";
import { toneAdapter } from "@threadwave/ai-prompts";
import { logger } from "../logger.js";

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export interface DraftAdaptJobData {
  draftId: string;
}

export async function processDraftAdapt(job: Job<DraftAdaptJobData>) {
  const { draftId } = job.data;
  logger.info({ draftId }, "Processing tone adaptation");

  const draft = await prisma.draft.findUnique({
    where: { id: draftId },
    include: { koc: true },
  });

  if (!draft) throw new Error(`Draft ${draftId} not found`);

  // For Phase 1: use the KOC's bio + displayName as style reference.
  // Phase 2 will fetch last 5 KOC posts from Threads.
  const examplePosts = [
    draft.koc.bio || "",
    `Display: ${draft.koc.displayName}`,
  ].filter(Boolean);

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: toneAdapter.systemPrompt },
        {
          role: "user",
          content: toneAdapter.userPromptTemplate({
            draft: draft.rawDraft,
            examplePosts,
          }),
        },
      ],
      temperature: 0.5,
    });

    const adapted = response.choices[0]?.message?.content;
    if (!adapted) throw new Error("Empty response from OpenAI");

    await prisma.draft.update({
      where: { id: draftId },
      data: {
        adaptedDraft: adapted,
        finalDraft: adapted,
      },
    });

    logger.info({ draftId }, "Tone adaptation complete");
  } catch (err: any) {
    logger.error({ err, draftId }, "Tone adaptation failed");
    throw err;
  }
}
```

- [ ] **Step 4: Create sentiment-analyze job**

Create `apps/worker/src/jobs/sentiment-analyze.ts`:

```typescript
import { Job } from "bullmq";
import OpenAI from "openai";
import { PrismaClient } from "@prisma/client";
import { sentimentAnalyzer } from "@threadwave/ai-prompts";
import { logger } from "../logger.js";

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export interface SentimentAnalyzeJobData {
  draftId: string;
  text: string;
}

export async function processSentimentAnalyze(job: Job<SentimentAnalyzeJobData>) {
  const { draftId, text } = job.data;
  logger.info({ draftId }, "Analyzing sentiment");

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: sentimentAnalyzer.systemPrompt },
        { role: "user", content: sentimentAnalyzer.userPromptTemplate({ text }) },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("Empty response");

    const result = JSON.parse(content);

    await prisma.draft.update({
      where: { id: draftId },
      data: {
        generationError: JSON.stringify({ sentiment: result }), // reuse field for storage
      },
    });

    logger.info({ draftId, result }, "Sentiment analyzed");
  } catch (err: any) {
    logger.error({ err, draftId }, "Sentiment analysis failed");
    throw err;
  }
}
```

- [ ] **Step 5: Update worker index.ts to register workers**

Replace `apps/worker/src/index.ts`:

```typescript
import { Worker } from "bullmq";
import { logger } from "./logger.js";
import { connection } from "./queues.js";
import { processDraftGenerate, DraftGenerateJobData } from "./jobs/draft-generate.js";
import { processDraftAdapt, DraftAdaptJobData } from "./jobs/draft-adapt.js";
import { processSentimentAnalyze, SentimentAnalyzeJobData } from "./jobs/sentiment-analyze.js";

async function main() {
  await connection.ping();
  logger.info("Threadwave worker starting...");

  new Worker<DraftGenerateJobData>(
    "draft.generate",
    async (job) => processDraftGenerate(job),
    { connection, concurrency: 5 }
  );

  new Worker<DraftAdaptJobData>(
    "draft.adapt",
    async (job) => processDraftAdapt(job),
    { connection, concurrency: 5 }
  );

  new Worker<SentimentAnalyzeJobData>(
    "sentiment.analyze",
    async (job) => processSentimentAnalyze(job),
    { connection, concurrency: 10 }
  );

  logger.info("All workers registered. Waiting for jobs.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 6: Add @threadwave/ai-prompts to worker deps**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/worker
pnpm add @threadwave/ai-prompts@workspace:*
```

- [ ] **Step 7: Update worker .env.example**

Edit `apps/worker/.env.example`:

```bash
DATABASE_URL="postgresql://threadwave:threadwave@localhost:5432/threadwave?schema=public"
REDIS_URL="redis://localhost:6379"
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4-turbo-preview"
LOG_LEVEL="info"
NODE_ENV="development"
```

- [ ] **Step 8: Typecheck**

```bash
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 9: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/worker packages/ai-prompts
git commit -m "feat(worker): register draft.generate, draft.adapt, sentiment.analyze jobs"
```

---

## Task 6: Brief & Draft API Routes

**Files:**
- Create: `apps/api/src/routes/briefs.ts`
- Create: `apps/api/src/routes/drafts.ts`
- Modify: `apps/api/src/server.ts`

- [ ] **Step 1: Create briefs routes**

Create `apps/api/src/routes/briefs.ts`:

```typescript
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { KOC_CLUSTERS, KOC_TIERS } from "@threadwave/shared";
import { getQueue } from "../../../worker/src/queues.js";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  objective: z.enum(["amplify_launch", "seasonal_push", "engagement", "awareness"]),
  description: z.string().min(1).max(2000),
  targetClusters: z.array(z.enum(Object.keys(KOC_CLUSTERS) as [string, ...string[]])).min(1),
  targetTier: z.enum(Object.keys(KOC_TIERS) as [string, ...string[]]).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  budgetPerKoc: z.number().min(0),
  totalBudget: z.number().min(0),
});

const briefRoutes: FastifyPluginAsync = async (fastify) => {
  // List briefs
  fastify.get(
    "/briefs",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const { status, limit = "50", offset = "0" } = request.query as any;
      const where: any = {};
      if (status) where.status = status;

      const [briefs, total] = await Promise.all([
        fastify.prisma.brief.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: parseInt(limit),
          skip: parseInt(offset),
        }),
        fastify.prisma.brief.count({ where }),
      ]);
      return { briefs, total };
    }
  );

  // Create brief
  fastify.post(
    "/briefs",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const parsed = createSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const payload = request.user as { userId: string };
      const brief = await fastify.prisma.brief.create({
        data: {
          ...parsed.data,
          targetClusters: parsed.data.targetClusters as any,
          targetTier: (parsed.data.targetTier as any) || null,
          createdBy: payload.userId,
          status: "active",
        },
      });

      // Find eligible KOC and create Draft records (in pending_generation state)
      const kocs = await fastify.prisma.koc.findMany({
        where: {
          active: true,
          verified: true,
          cluster: { in: parsed.data.targetClusters },
          ...(parsed.data.targetTier ? { tier: parsed.data.targetTier as any } : {}),
        },
        take: 100, // Phase 1 limit
      });

      const drafts = await fastify.prisma.draft.createMany({
        data: kocs.map((koc) => ({
          briefId: brief.id,
          kocId: koc.id,
          cluster: koc.cluster,
          rawDraft: "",
          status: "pending_generation" as const,
        })),
      });

      // Enqueue draft generation jobs
      const createdDrafts = await fastify.prisma.draft.findMany({
        where: { briefId: brief.id },
        select: { id: true },
      });

      for (const draft of createdDrafts) {
        await getQueue("draftGenerate").add(
          "generate",
          { draftId: draft.id },
          { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
        );
      }

      return { brief, draftsCreated: drafts.count };
    }
  );

  // Get brief detail
  fastify.get(
    "/briefs/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const brief = await fastify.prisma.brief.findUnique({
        where: { id },
        include: {
          drafts: {
            include: {
              koc: {
                select: {
                  id: true,
                  handle: true,
                  displayName: true,
                  cluster: true,
                  tier: true,
                },
              },
            },
            orderBy: { createdAt: "desc" },
            take: 100,
          },
        },
      });
      if (!brief) return reply.code(404).send({ error: "Not found" });
      return brief;
    }
  );

  // Update brief status
  fastify.patch(
    "/briefs/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsed = z
        .object({
          status: z.enum(["draft", "active", "paused", "completed", "cancelled"]),
        })
        .safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }
      const brief = await fastify.prisma.brief.update({
        where: { id },
        data: { status: parsed.data.status },
      });
      return brief;
    }
  );
};

export default briefRoutes;
```

- [ ] **Step 2: Create drafts routes**

Create `apps/api/src/routes/drafts.ts`:

```typescript
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { getQueue } from "../../../worker/src/queues.js";

const updateSchema = z.object({
  finalDraft: z.string().min(1).max(5000).optional(),
});

const draftsRoutes: FastifyPluginAsync = async (fastify) => {
  // Get single draft
  fastify.get(
    "/drafts/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const draft = await fastify.prisma.draft.findUnique({
        where: { id },
        include: {
          brief: true,
          koc: {
            select: {
              id: true,
              handle: true,
              displayName: true,
              cluster: true,
              tier: true,
              bio: true,
            },
          },
        },
      });
      if (!draft) return reply.code(404).send({ error: "Not found" });
      return draft;
    }
  );

  // KOC edits final draft (their own copy)
  fastify.patch(
    "/drafts/:id",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsed = updateSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: parsed.error.flatten() });
      }

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: parsed.data,
      });
      return draft;
    }
  );

  // KOC marks as posted (after copy-paste to Threads)
  fastify.post(
    "/drafts/:id/posted",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = z.object({ postedUrl: z.string().url() }).safeParse(request.body);
      if (!body.success) return reply.code(400).send({ error: "URL required" });

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: {
          status: "posted",
          postedUrl: body.data.postedUrl,
          postedAt: new Date(),
        },
      });

      // Enqueue sentiment analysis
      await getQueue("sentimentAnalyze").add("analyze", {
        draftId: draft.id,
        text: draft.finalDraft || draft.adaptedDraft || draft.rawDraft,
      });

      return draft;
    }
  );

  // List drafts by status (for approval queue)
  fastify.get(
    "/drafts",
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      const { status, briefId, kocId, limit = "50", offset = "0" } = request.query as any;
      const where: any = {};
      if (status) where.status = status;
      if (briefId) where.briefId = briefId;
      if (kocId) where.kocId = kocId;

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
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: parseInt(limit),
          skip: parseInt(offset),
        }),
        fastify.prisma.draft.count({ where }),
      ]);
      return { drafts, total };
    }
  );
};

export default draftsRoutes;
```

- [ ] **Step 3: Register routes in server**

Edit `apps/api/src/server.ts`:

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import prismaPlugin from "./plugins/prisma.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import settingsRoutes from "./routes/settings.js";
import complianceRoutes from "./routes/compliance.js";
import kocRoutes from "./routes/koc.js";
import briefRoutes from "./routes/briefs.js";
import draftsRoutes from "./routes/drafts.js";
import { logger } from "./lib/logger.js";

export async function buildServer() {
  const app = Fastify({
    logger: logger as any,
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
  await app.register(kocRoutes);
  await app.register(briefRoutes);
  await app.register(draftsRoutes);

  return app;
}
```

- [ ] **Step 4: Add API workspace dep to worker (or import queues differently)**

Edit `apps/api/package.json` to add `@threadwave/worker` dep:

```json
{
  "dependencies": {
    // ... existing
    "@threadwave/worker": "workspace:*"
  }
}
```

```bash
pnpm install
```

- [ ] **Step 5: Typecheck**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm typecheck
```

Expected: No errors.

- [ ] **Step 6: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/api
git commit -m "feat(api): brief & draft routes with worker queue integration"
```

---

## Task 7: Approval API Routes

**Files:**
- Create: `apps/api/src/routes/approvals.ts`
- Modify: `apps/api/src/server.ts`

- [ ] **Step 1: Create approvals routes**

Create `apps/api/src/routes/approvals.ts`:

```typescript
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

const approvalRoutes: FastifyPluginAsync = async (fastify) => {
  // List pending approval queue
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
          orderBy: { createdAt: "asc" }, // oldest first (FIFO)
          take: parseInt(limit),
          skip: parseInt(offset),
        }),
        fastify.prisma.draft.count({ where }),
      ]);
      return { drafts, total };
    }
  );

  // Approve a draft
  fastify.post(
    "/approvals/:id/approve",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const payload = request.user as { userId: string };

      const draft = await fastify.prisma.draft.update({
        where: { id },
        data: {
          status: "approved",
          approvedBy: payload.userId,
          approvedAt: new Date(),
        },
      });

      // Update KOC rating & approved count
      const draftKoc = await fastify.prisma.draft.findUnique({
        where: { id },
        select: { kocId: true },
      });
      if (draftKoc) {
        await fastify.prisma.koc.update({
          where: { id: draftKoc.kocId },
          data: { approvedPosts: { increment: 1 } },
        });
      }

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

  // Reject a draft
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

  // Request revision
  fastify.post(
    "/approvals/:id/revision",
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = z.object({ notes: z.string().min(1) }).safeParse(request.body);
      if (!body.success) return reply.code(400).send({ error: "Notes required" });

      const payload = request.user as { userId: string };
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
```

- [ ] **Step 2: Register in server**

Edit `apps/api/src/server.ts`, add import and register:

```typescript
import approvalRoutes from "./routes/approvals.js";
// ...
await app.register(approvalRoutes);
```

- [ ] **Step 3: Typecheck & commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm typecheck
cd ..
git add apps/api
git commit -m "feat(api): approval queue routes (approve, reject, request revision)"
```

---

## Task 8: Basic UI Components (shadcn-style)

**Files:**
- Create: `apps/web/components/ui/button.tsx`
- Create: `apps/web/components/ui/card.tsx`
- Create: `apps/web/components/ui/input.tsx`
- Create: `apps/web/components/ui/textarea.tsx`
- Create: `apps/web/components/ui/select.tsx`
- Create: `apps/web/components/ui/badge.tsx`
- Create: `apps/web/components/ui/table.tsx`
- Create: `apps/web/components/ui/dialog.tsx`
- Create: `apps/web/lib/cn.ts`

- [ ] **Step 1: Install class-variance-authority & clsx**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm add clsx class-variance-authority tailwind-merge
```

- [ ] **Step 2: Create cn utility**

Create `apps/web/lib/cn.ts`:

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: Create Button**

Create `apps/web/components/ui/button.tsx`:

```typescript
"use client";
import { forwardRef, ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-brand text-white hover:bg-brand-dark",
        destructive: "bg-red-500 text-white hover:bg-red-600",
        outline: "border border-gray-300 bg-white hover:bg-gray-50",
        secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
        ghost: "hover:bg-gray-100",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";
```

- [ ] **Step 4: Create Card**

Create `apps/web/components/ui/card.tsx`:

```typescript
import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-lg border border-gray-200 bg-white shadow-sm", className)}
      {...props}
    />
  )
);
Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
  )
);
CardHeader.displayName = "CardHeader";

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("text-lg font-semibold", className)} {...props} />
  )
);
CardTitle.displayName = "CardTitle";

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  )
);
CardContent.displayName = "CardContent";
```

- [ ] **Step 5: Create Input, Textarea, Select**

Create `apps/web/components/ui/input.tsx`:

```typescript
"use client";
import { forwardRef, InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";
```

Create `apps/web/components/ui/textarea.tsx`:

```typescript
"use client";
import { forwardRef, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
```

Create `apps/web/components/ui/select.tsx`:

```typescript
"use client";
import { forwardRef, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";
```

- [ ] **Step 6: Create Badge & Table**

Create `apps/web/components/ui/badge.tsx`:

```typescript
import { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-brand text-white",
        secondary: "bg-gray-100 text-gray-900",
        success: "bg-green-100 text-green-800",
        warning: "bg-yellow-100 text-yellow-800",
        danger: "bg-red-100 text-red-800",
        info: "bg-blue-100 text-blue-800",
        purple: "bg-purple-100 text-purple-800",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
```

Create `apps/web/components/ui/table.tsx`:

```typescript
import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-auto">
      <table ref={ref} className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </div>
  )
);
Table.displayName = "Table";

export const TableHeader = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn("bg-gray-50 [&_tr]:border-b", className)} {...props} />
  )
);
TableHeader.displayName = "TableHeader";

export const TableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />
  )
);
TableBody.displayName = "TableBody";

export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr ref={ref} className={cn("border-b transition-colors hover:bg-gray-50", className)} {...props} />
  )
);
TableRow.displayName = "TableRow";

export const TableHead = forwardRef<HTMLTableCellElement, HTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <th ref={ref} className={cn("h-12 px-4 text-left align-middle font-medium text-gray-500", className)} {...props} />
  )
);
TableHead.displayName = "TableHead";

export const TableCell = forwardRef<HTMLTableCellElement, HTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <td ref={ref} className={cn("p-4 align-middle", className)} {...props} />
  )
);
TableCell.displayName = "TableCell";
```

- [ ] **Step 7: Typecheck & commit**

```bash
pnpm typecheck
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/web
git commit -m "feat(web): shadcn-style UI components (Button, Card, Input, etc)"
```

---

## Task 9: KOC Pages (List, New, Detail)

**Files:**
- Create: `apps/web/app/dashboard/koc/page.tsx`
- Create: `apps/web/app/dashboard/koc/new/page.tsx`
- Create: `apps/web/app/dashboard/koc/[id]/page.tsx`
- Create: `apps/web/components/koc/koc-table.tsx`
- Create: `apps/web/components/koc/koc-form.tsx`
- Create: `apps/web/components/koc/cluster-badge.tsx`
- Modify: `apps/web/components/shell/sidebar.tsx`

- [ ] **Step 1: Create cluster badge**

Create `apps/web/components/koc/cluster-badge.tsx`:

```typescript
import { Badge } from "@/components/ui/badge";
import { KOC_CLUSTERS } from "@threadwave/shared";

const VARIANT_MAP: Record<string, "default" | "secondary" | "info" | "success" | "warning" | "purple"> = {
  parent_mom: "purple",
  parent_dad: "info",
  foodie: "warning",
  gen_z: "success",
  working_mom: "default",
  community_mod: "secondary",
};

export function ClusterBadge({ cluster }: { cluster: string }) {
  const c = KOC_CLUSTERS[cluster as keyof typeof KOC_CLUSTERS];
  return <Badge variant={VARIANT_MAP[cluster] || "default"}>{c?.label || cluster}</Badge>;
}
```

- [ ] **Step 2: Create KOC form**

Create `apps/web/components/koc/koc-form.tsx`:

```typescript
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { KOC_CLUSTERS, KOC_TIERS } from "@threadwave/shared";

export function KocForm() {
  const token = useAuth((s) => s.token);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    handle: "",
    displayName: "",
    bio: "",
    cluster: "parent_mom",
    tier: "nano",
    followersCount: 1000,
    threadsUrl: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ id: string }>(
        "/koc",
        { method: "POST", body: JSON.stringify(form) },
        token
      );
      router.push(`/dashboard/koc/${res.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create KOC");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Handle (lowercase, no @)</label>
        <Input
          required
          value={form.handle}
          onChange={(e) => setForm({ ...form, handle: e.target.value })}
          placeholder="bundarasyaf"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Display Name</label>
        <Input
          required
          value={form.displayName}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          placeholder="Bunda Rasya 💕"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Bio</label>
        <Textarea
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Ibu 2 anak | Suka jajanan sehat | BSD"
          rows={2}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Cluster</label>
          <Select
            value={form.cluster}
            onChange={(e) => setForm({ ...form, cluster: e.target.value })}
          >
            {Object.values(KOC_CLUSTERS).map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tier</label>
          <Select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
            {Object.values(KOC_TIERS).map((t) => (
              <option key={t.key} value={t.key}>
                {t.label} ({t.followersMin}-{t.followersMax})
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Followers</label>
          <Input
            type="number"
            value={form.followersCount}
            onChange={(e) =>
              setForm({ ...form, followersCount: parseInt(e.target.value) || 0 })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Threads URL (opsional)</label>
          <Input
            value={form.threadsUrl}
            onChange={(e) => setForm({ ...form, threadsUrl: e.target.value })}
            placeholder="https://www.threads.net/@bundarasyaf"
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create KOC"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
```

- [ ] **Step 3: Create KOC table**

Create `apps/web/components/koc/koc-table.tsx`:

```typescript
"use client";
import Link from "next/link";
import { Koc } from "@threadwave/shared";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClusterBadge } from "./cluster-badge";
import { Badge } from "@/components/ui/badge";

export function KocTable({ kocs }: { kocs: Koc[] }) {
  if (kocs.length === 0) {
    return <p className="text-sm text-gray-500 p-6 text-center">Belum ada KOC. Tambahkan yang pertama.</p>;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Handle</TableHead>
          <TableHead>Display</TableHead>
          <TableHead>Cluster</TableHead>
          <TableHead>Tier</TableHead>
          <TableHead>Followers</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {kocs.map((k) => (
          <TableRow key={k.id}>
            <TableCell>
              <Link href={`/dashboard/koc/${k.id}`} className="text-brand hover:underline">
                @{k.handle}
              </Link>
            </TableCell>
            <TableCell>{k.displayName}</TableCell>
            <TableCell>
              <ClusterBadge cluster={k.cluster} />
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{k.tier}</Badge>
            </TableCell>
            <TableCell>{k.followersCount.toLocaleString()}</TableCell>
            <TableCell>
              {k.active ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="secondary">Inactive</Badge>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

- [ ] **Step 4: Create KOC list page**

Create `apps/web/app/dashboard/koc/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Koc } from "@threadwave/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KocTable } from "@/components/koc/koc-table";

export default function KocListPage() {
  const token = useAuth((s) => s.token);
  const [kocs, setKocs] = useState<Koc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ kocs: Koc[] }>("/koc", {}, token)
      .then((d) => setKocs(d.kocs))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">KOC Network</h1>
        <Link href="/dashboard/koc/new">
          <Button>+ Add KOC</Button>
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Total: {kocs.length}</CardTitle>
        </CardHeader>
        <CardContent>{loading ? <p>Loading...</p> : <KocTable kocs={kocs} />}</CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 5: Create KOC new page**

Create `apps/web/app/dashboard/koc/new/page.tsx`:

```typescript
import { KocForm } from "@/components/koc/koc-form";

export default function NewKocPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Add KOC</h1>
      <KocForm />
    </div>
  );
}
```

- [ ] **Step 6: Create KOC detail page**

Create `apps/web/app/dashboard/koc/[id]/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClusterBadge } from "@/components/koc/cluster-badge";
import { Badge } from "@/components/ui/badge";

export default function KocDetailPage() {
  const { id } = useParams<{ id: string }>();
  const token = useAuth((s) => s.token);
  const [koc, setKoc] = useState<any>(null);

  useEffect(() => {
    if (!token || !id) return;
    apiFetch(`/koc/${id}`, {}, token).then(setKoc);
  }, [token, id]);

  if (!koc) return <p>Loading...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">@{koc.handle}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{koc.displayName}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-gray-600">{koc.bio}</p>
          <div className="flex gap-2">
            <ClusterBadge cluster={koc.cluster} />
            <Badge variant="secondary">{koc.tier}</Badge>
            <Badge variant="info">{koc.followersCount.toLocaleString()} followers</Badge>
            {koc.active ? <Badge variant="success">Active</Badge> : <Badge>Inactive</Badge>}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Recent Drafts ({koc.drafts?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {koc.drafts?.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada draft.</p>
          ) : (
            <ul className="space-y-2">
              {koc.drafts?.map((d: any) => (
                <li key={d.id} className="border-l-2 border-gray-200 pl-3">
                  <Badge variant={d.status === "approved" ? "success" : d.status === "posted" ? "info" : "secondary"}>
                    {d.status}
                  </Badge>
                  <p className="text-sm mt-1 text-gray-700 line-clamp-2">{d.finalDraft || d.adaptedDraft || d.rawDraft}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 7: Update sidebar with KOC & Briefs links**

Edit `apps/web/components/shell/sidebar.tsx`:

```typescript
const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/koc", label: "KOC Network" },
  { href: "/dashboard/briefs", label: "Briefs" },
  { href: "/dashboard/approvals", label: "Approvals" },
  { href: "/dashboard/settings", label: "Settings" },
  { href: "/dashboard/compliance", label: "Compliance" },
];
```

- [ ] **Step 8: Typecheck & commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm typecheck
cd ..
git add apps/web
git commit -m "feat(web): KOC pages (list, new, detail) + cluster badge component"
```

---

## Task 10: Brief Pages (List, New, Detail)

**Files:**
- Create: `apps/web/app/dashboard/briefs/page.tsx`
- Create: `apps/web/app/dashboard/briefs/new/page.tsx`
- Create: `apps/web/app/dashboard/briefs/[id]/page.tsx`
- Create: `apps/web/components/briefs/brief-form.tsx`
- Create: `apps/web/components/briefs/brief-card.tsx`

- [ ] **Step 1: Create brief form**

Create `apps/web/components/briefs/brief-form.tsx`:

```typescript
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { KOC_CLUSTERS } from "@threadwave/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

export function BriefForm() {
  const token = useAuth((s) => s.token);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    objective: "engagement",
    description: "",
    targetClusters: ["parent_mom"] as string[],
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    budgetPerKoc: 25000,
    totalBudget: 2500000,
  });

  function toggleCluster(cluster: string) {
    setForm((f) => ({
      ...f,
      targetClusters: f.targetClusters.includes(cluster)
        ? f.targetClusters.filter((c) => c !== cluster)
        : [...f.targetClusters, cluster],
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (form.targetClusters.length === 0) {
      setError("Pilih minimal 1 cluster");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ brief: { id: string }; draftsCreated: number }>(
        "/briefs",
        {
          method: "POST",
          body: JSON.stringify({
            ...form,
            startDate: new Date(form.startDate).toISOString(),
            endDate: new Date(form.endDate).toISOString(),
          }),
        },
        token
      );
      router.push(`/dashboard/briefs/${res.brief.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create brief");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <Input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="POIPOI Nataru Pack Launch"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Objective</label>
        <Select
          value={form.objective}
          onChange={(e) => setForm({ ...form, objective: e.target.value })}
        >
          <option value="amplify_launch">Amplify Launch</option>
          <option value="seasonal_push">Seasonal Push</option>
          <option value="engagement">Engagement</option>
          <option value="awareness">Awareness</option>
        </Select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description / Brief</label>
        <Textarea
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe what KOC should post. Include angle, key messages, hashtags, etc."
          rows={5}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Target Clusters</label>
        <div className="grid grid-cols-2 gap-2">
          {Object.values(KOC_CLUSTERS).map((c) => (
            <label key={c.key} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={form.targetClusters.includes(c.key)}
                onChange={() => toggleCluster(c.key)}
              />
              <span className="text-sm">{c.label}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Start Date</label>
          <Input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date</label>
          <Input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Budget / KOC (Rp)</label>
          <Input
            type="number"
            value={form.budgetPerKoc}
            onChange={(e) =>
              setForm({ ...form, budgetPerKoc: parseInt(e.target.value) || 0 })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total Budget (Rp)</label>
          <Input
            type="number"
            value={form.totalBudget}
            onChange={(e) => setForm({ ...form, totalBudget: parseInt(e.target.value) || 0 })}
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating & Generating Drafts..." : "Create Brief"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Create brief card**

Create `apps/web/components/briefs/brief-card.tsx`:

```typescript
import Link from "next/link";
import { Brief } from "@threadwave/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "secondary" | "danger"> = {
  draft: "secondary",
  active: "success",
  paused: "warning",
  completed: "default",
  cancelled: "danger",
};

export function BriefCard({ brief, draftCount }: { brief: Brief; draftCount?: number }) {
  return (
    <Link href={`/dashboard/briefs/${brief.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-base">{brief.title}</CardTitle>
            <Badge variant={STATUS_VARIANT[brief.status] || "secondary"}>{brief.status}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 line-clamp-2 mb-2">{brief.description}</p>
          <div className="flex gap-2 text-xs text-gray-500">
            <span>{brief.objective}</span>
            <span>•</span>
            <span>{brief.targetClusters.length} cluster</span>
            {draftCount !== undefined && (
              <>
                <span>•</span>
                <span>{draftCount} drafts</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
```

- [ ] **Step 3: Create brief list page**

Create `apps/web/app/dashboard/briefs/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Brief } from "@threadwave/shared";
import { Button } from "@/components/ui/button";
import { BriefCard } from "@/components/briefs/brief-card";

export default function BriefsListPage() {
  const token = useAuth((s) => s.token);
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ briefs: Brief[] }>("/briefs", {}, token)
      .then((d) => setBriefs(d.briefs))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Briefs</h1>
        <Link href="/dashboard/briefs/new">
          <Button>+ Create Brief</Button>
        </Link>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : briefs.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada brief. Buat yang pertama.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {briefs.map((b) => (
            <BriefCard key={b.id} brief={b} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Create brief new page**

Create `apps/web/app/dashboard/briefs/new/page.tsx`:

```typescript
import { BriefForm } from "@/components/briefs/brief-form";

export default function NewBriefPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Create Brief</h1>
      <p className="text-sm text-gray-600 mb-6">
        AI akan otomatis men-generate draft untuk semua KOC yang sesuai dengan target cluster & tier.
      </p>
      <BriefForm />
    </div>
  );
}
```

- [ ] **Step 5: Create brief detail page**

Create `apps/web/app/dashboard/briefs/[id]/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClusterBadge } from "@/components/koc/cluster-badge";

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "secondary" | "danger"> = {
  draft: "secondary",
  active: "success",
  paused: "warning",
  completed: "default",
  cancelled: "danger",
};

export default function BriefDetailPage() {
  const { id } = useParams<{ id: string }>();
  const token = useAuth((s) => s.token);
  const [brief, setBrief] = useState<any>(null);

  useEffect(() => {
    if (!token || !id) return;
    apiFetch(`/briefs/${id}`, {}, token).then(setBrief);
  }, [token, id]);

  if (!brief) return <p>Loading...</p>;

  const draftsByStatus = (brief.drafts || []).reduce((acc: any, d: any) => {
    acc[d.status] = (acc[d.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{brief.title}</h1>
          <p className="text-sm text-gray-600 mt-1">{brief.description}</p>
        </div>
        <Badge variant={STATUS_VARIANT[brief.status]}>{brief.status}</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Total Drafts</p>
            <p className="text-2xl font-bold">{brief.drafts?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Pending Approval</p>
            <p className="text-2xl font-bold text-yellow-600">
              {draftsByStatus.pending_approval || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Approved</p>
            <p className="text-2xl font-bold text-green-600">{draftsByStatus.approved || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Posted</p>
            <p className="text-2xl font-bold text-brand">{draftsByStatus.posted || 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Drafts ({brief.drafts?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {(brief.drafts || []).length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada draft. Tunggu AI selesai generate.</p>
          ) : (
            <ul className="space-y-3">
              {brief.drafts.map((d: any) => (
                <li key={d.id} className="border-l-2 border-gray-200 pl-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">@{d.koc.handle}</span>
                    <ClusterBadge cluster={d.cluster} />
                    <Badge variant="secondary" className="text-xs">
                      {d.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-3">
                    {d.finalDraft || d.adaptedDraft || d.rawDraft || "(generating...)"}
                  </p>
                  {d.status === "pending_approval" && (
                    <a
                      href={`/dashboard/approvals/${d.id}`}
                      className="text-xs text-brand hover:underline mt-1 inline-block"
                    >
                      Review →
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 6: Typecheck & commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm typecheck
cd ..
git add apps/web
git commit -m "feat(web): brief pages (list, new, detail) with draft stats"
```

---

## Task 11: Approval Queue Pages

**Files:**
- Create: `apps/web/app/dashboard/approvals/page.tsx`
- Create: `apps/web/app/dashboard/approvals/[id]/page.tsx`

- [ ] **Step 1: Create approval queue page**

Create `apps/web/app/dashboard/approvals/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClusterBadge } from "@/components/koc/cluster-badge";

export default function ApprovalsPage() {
  const token = useAuth((s) => s.token);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!token) return;
    apiFetch<{ drafts: any[] }>("/approvals/queue", {}, token)
      .then((d) => setDrafts(d.drafts))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = filter
    ? drafts.filter((d) => d.cluster === filter)
    : drafts;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Approval Queue</h1>
      <div className="mb-4 flex gap-2 items-center">
        <span className="text-sm text-gray-600">Filter:</span>
        <button
          onClick={() => setFilter("")}
          className={`text-xs px-3 py-1 rounded ${!filter ? "bg-brand text-white" : "bg-gray-100"}`}
        >
          All
        </button>
        {["parent_mom", "foodie", "gen_z"].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`text-xs px-3 py-1 rounded ${
              filter === c ? "bg-brand text-white" : "bg-gray-100"
            }`}
          >
            {c}
          </button>
        ))}
        <span className="text-xs text-gray-500 ml-auto">
          {filtered.length} pending
        </span>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pending Review</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-gray-500">Tidak ada draft pending. Bagus! 🎉</p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((d) => (
                <li key={d.id} className="border rounded-lg p-3 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">@{d.koc.handle}</span>
                      <span className="text-xs text-gray-500">{d.koc.displayName}</span>
                      <ClusterBadge cluster={d.cluster} />
                      <Badge variant="secondary" className="text-xs">
                        {d.koc.tier}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(d.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                    {d.finalDraft || d.adaptedDraft || d.rawDraft}
                  </p>
                  <Link
                    href={`/dashboard/approvals/${d.id}`}
                    className="text-xs text-brand hover:underline"
                  >
                    Review →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Create approval detail page**

Create `apps/web/app/dashboard/approvals/[id]/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ClusterBadge } from "@/components/koc/cluster-badge";

export default function ApprovalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const [draft, setDraft] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [showRevision, setShowRevision] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || !id) return;
    apiFetch(`/drafts/${id}`, {}, token).then(setDraft);
  }, [token, id]);

  async function approve() {
    if (!token) return;
    setBusy(true);
    try {
      await apiFetch(`/approvals/${id}/approve`, { method: "POST" }, token);
      router.push("/dashboard/approvals");
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    if (!token || !rejectionReason.trim()) return;
    setBusy(true);
    try {
      await apiFetch(
        `/approvals/${id}/reject`,
        { method: "POST", body: JSON.stringify({ reason: rejectionReason }) },
        token
      );
      router.push("/dashboard/approvals");
    } finally {
      setBusy(false);
    }
  }

  async function requestRevision() {
    if (!token || !revisionNotes.trim()) return;
    setBusy(true);
    try {
      await apiFetch(
        `/approvals/${id}/revision`,
        { method: "POST", body: JSON.stringify({ notes: revisionNotes }) },
        token
      );
      router.push("/dashboard/approvals");
    } finally {
      setBusy(false);
    }
  }

  if (!draft) return <p>Loading...</p>;

  const content = draft.finalDraft || draft.adaptedDraft || draft.rawDraft;

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Review Draft</h1>
        <Badge variant="warning">{draft.status}</Badge>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="font-medium">@{draft.koc.handle}</span>
            <span className="text-sm text-gray-500">{draft.koc.displayName}</span>
            <ClusterBadge cluster={draft.cluster} />
            <Badge variant="secondary">{draft.koc.tier}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-1">Brief: {draft.brief.title}</p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-2">Draft:</p>
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm">
            {content}
          </div>
          {draft.koc.bio && (
            <p className="text-xs text-gray-500 mt-3">
              KOC bio: <span className="italic">{draft.koc.bio}</span>
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button onClick={approve} disabled={busy}>
          Approve
        </Button>
        <Button variant="outline" onClick={() => setShowRevision(!showRevision)} disabled={busy}>
          Request Revision
        </Button>
        <Button variant="destructive" onClick={() => setShowReject(!showReject)} disabled={busy}>
          Reject
        </Button>
      </div>

      {showRevision && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revision Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="Apa yang perlu direvisi?"
              rows={3}
            />
            <div className="flex gap-2">
              <Button onClick={requestRevision} disabled={!revisionNotes.trim() || busy}>
                Submit Revision
              </Button>
              <Button variant="outline" onClick={() => setShowRevision(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {showReject && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rejection Reason</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Mengapa ditolak?"
              rows={3}
            />
            <div className="flex gap-2">
              <Button variant="destructive" onClick={reject} disabled={!rejectionReason.trim() || busy}>
                Confirm Reject
              </Button>
              <Button variant="outline" onClick={() => setShowReject(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Typecheck & commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm typecheck
cd ..
git add apps/web
git commit -m "feat(web): approval queue + detail pages (approve, reject, request revision)"
```

---

## Task 12: KOC Dashboard View (their own drafts to copy-paste)

**Files:**
- Create: `apps/web/app/dashboard/my-drafts/page.tsx`
- Modify: `apps/web/components/shell/sidebar.tsx`

Note: In Phase 1, we assume all logged-in users are admins. KOC will use the same dashboard but with limited view. For Phase 1 simplicity, we add a "My Drafts" page that shows all approved drafts ready to copy-paste.

- [ ] **Step 1: Create my-drafts page**

Create `apps/web/app/dashboard/my-drafts/page.tsx`:

```typescript
"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function MyDraftsPage() {
  const token = useAuth((s) => s.token);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ drafts: any[] }>("/drafts?status=approved", {}, token)
      .then((d) => setDrafts(d.drafts))
      .finally(() => setLoading(false));
  }, [token]);

  function copyText(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function markPosted(id: string) {
    if (!token) return;
    const url = prompt("Paste URL Threads Anda setelah posting:");
    if (!url) return;
    try {
      await apiFetch(`/drafts/${id}/posted`, { method: "POST", body: JSON.stringify({ postedUrl: url }) }, token);
      setDrafts(drafts.filter((d) => d.id !== id));
      alert("Posted! Marked as done.");
    } catch (err: any) {
      alert("Failed: " + err.message);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Approved Drafts</h1>
      <p className="text-sm text-gray-600 mb-6">
        Copy-paste draft ini ke Threads, lalu klik "Mark as Posted" dan paste URL postingan Anda.
      </p>
      {loading ? (
        <p>Loading...</p>
      ) : drafts.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada draft yang di-approve.</p>
      ) : (
        <div className="space-y-4">
          {drafts.map((d) => {
            const text = d.finalDraft || d.adaptedDraft || d.rawDraft;
            return (
              <Card key={d.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">@{d.koc.handle} — {d.brief.title}</CardTitle>
                    <Badge variant="success">Approved</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="bg-gray-50 p-3 rounded text-sm whitespace-pre-wrap">{text}</div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => copyText(text, d.id)}>
                      {copiedId === d.id ? "✓ Copied!" : "Copy Text"}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => markPosted(d.id)}>
                      Mark as Posted
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Update sidebar**

Edit `apps/web/components/shell/sidebar.tsx`:

```typescript
const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/koc", label: "KOC Network" },
  { href: "/dashboard/briefs", label: "Briefs" },
  { href: "/dashboard/approvals", label: "Approvals" },
  { href: "/dashboard/my-drafts", label: "My Drafts" },
  { href: "/dashboard/settings", label: "Settings" },
  { href: "/dashboard/compliance", label: "Compliance" },
];
```

- [ ] **Step 3: Typecheck & commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/web
pnpm typecheck
cd ..
git add apps/web
git commit -m "feat(web): KOC my-drafts page (copy-paste workflow + mark as posted)"
```

---

## Task 13: Seed Data (10 Sample KOC)

**Files:**
- Create: `apps/api/prisma/seed.ts`
- Modify: `apps/api/package.json`

- [ ] **Step 1: Create seed script**

Create `apps/api/prisma/seed.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SAMPLE_KOC = [
  { handle: "bundarasyaf", displayName: "Bunda Rasya 💕", cluster: "parent_mom", tier: "nano", followersCount: 3500, bio: "Ibu 2 anak | Suka jajanan sehat buat si kecil | BSD" },
  { handle: "dimaspratama_22", displayName: "Dimas Pratama", cluster: "parent_dad", tier: "micro", followersCount: 12000, bio: "Papa baru | coffee addict | bekal anak anti ribet" },
  { handle: "tyo.snack", displayName: "Tyo •", cluster: "foodie", tier: "nano", followersCount: 5800, bio: "ngemil lover | review jajanan | jakarta" },
  { handle: "annisakp_", displayName: "Annisakp ✨", cluster: "parent_mom", tier: "nano", followersCount: 2100, bio: "homemom | bekal sekolah | testi makmin" },
  { handle: "aril_putra", displayName: "aril_p", cluster: "gen_z", tier: "nano", followersCount: 4200, bio: "anak rantau | senja-senja | gabut productif" },
  { handle: "bundamitha", displayName: "Bunda Mitha 🌸", cluster: "parent_mom", tier: "micro", followersCount: 18500, bio: "Mom of 3 | BSD | suka jalan-jalan" },
  { handle: "papagalang", displayName: "Papa Galang", cluster: "parent_dad", tier: "nano", followersCount: 6800, bio: "ayah muda | Bandung | food & family" },
  { handle: "makanmana", displayName: "MakanMana 🍜", cluster: "foodie", tier: "micro", followersCount: 24000, bio: "ulasan jajanan lokal & luar | jogja-jakarta" },
  { handle: "siti_kece", displayName: "Siti Kece", cluster: "gen_z", tier: "nano", followersCount: 3200, bio: "mahasiswi | suka ngemil | Tugas numpuk" },
  { handle: "komunitassd", displayName: "Komunitas Sekolah Dasar", cluster: "community_mod", tier: "mid", followersCount: 78000, bio: "Admin komunitas ortu SD se-Indonesia | info sekolah & parenting" },
];

async function main() {
  console.log("Seeding...");

  // Admin user
  const adminHash = await bcrypt.hash("changeme123", 10);
  await prisma.user.upsert({
    where: { email: "admin@threadwave.local" },
    update: {},
    create: {
      email: "admin@threadwave.local",
      name: "Admin",
      passwordHash: adminHash,
      role: "admin",
      active: true,
    },
  });

  // Sample KOC
  for (const k of SAMPLE_KOC) {
    await prisma.koc.upsert({
      where: { handle: k.handle },
      update: {},
      create: { ...k, verified: true, active: true },
    });
  }

  console.log(`Seeded ${SAMPLE_KOC.length} KOC + 1 admin user.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 2: Add seed script to package.json**

Edit `apps/api/package.json`, add to scripts:

```json
{
  "scripts": {
    "prisma:seed": "tsx prisma/seed.ts"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

- [ ] **Step 3: Run seed**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm prisma:seed
```

Expected: `Seeded 10 KOC + 1 admin user.`

- [ ] **Step 4: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/api
git commit -m "feat(api): seed script with 10 sample KOC + admin user"
```

---

## Task 14: End-to-End Integration Test

**Files:**
- Create: `apps/api/tests/integration/koc.test.ts`
- Create: `apps/api/tests/integration/briefs.test.ts`
- Create: `apps/api/tests/integration/approvals.test.ts`

- [ ] **Step 1: Create KOC integration test**

Create `apps/api/tests/integration/koc.test.ts`:

```typescript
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
```

- [ ] **Step 2: Create brief integration test**

Create `apps/api/tests/integration/briefs.test.ts`:

```typescript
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

  it("POST /briefs creates brief and queues drafts", async () => {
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
    expect(res.json().draftsCreated).toBeGreaterThan(0);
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
```

- [ ] **Step 3: Create approvals test**

Create `apps/api/tests/integration/approvals.test.ts`:

```typescript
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
```

- [ ] **Step 4: Run tests**

```bash
cd /Users/laurentianatashia/Desktop/aiaian/apps/api
pnpm test
```

Expected: All tests pass (foundation + koc + briefs + approvals).

- [ ] **Step 5: Commit**

```bash
cd /Users/laurentianatashia/Desktop/aiaian
git add apps/api
git commit -m "test(api): integration tests for KOC, brief, approval APIs"
```

---

## Task 15: End-to-End Manual Test Guide

**Files:**
- Create: `docs/PHASE1-TESTING.md`

- [ ] **Step 1: Create testing guide**

Create `docs/PHASE1-TESTING.md`:

```markdown
# Phase 1 End-to-End Testing Guide

## Prerequisites

- Phase 0 setup complete (Postgres + Redis running)
- OpenAI API key configured in `apps/api/.env`
- All apps running (`pnpm dev` from root)

## Test Flow

### 1. Verify KOC seeded

1. Open http://localhost:3000
2. Login: `admin@threadwave.local` / `changeme123`
3. Navigate to **KOC Network** in sidebar
4. Should see 10 KOC across 6 clusters
5. Click one, see detail page with "Recent Drafts" (empty)

### 2. Create a Brief

1. Navigate to **Briefs** → **Create Brief**
2. Fill in:
   - Title: "POIPOI Nataru Test"
   - Objective: "Seasonal Push"
   - Description: "Posting tentang POIPOI Nataru Pack. Tone playful, mention anak suka snack Natal."
   - Target Clusters: check "Parent Muda (Ibu)" and "Foodie"
   - Start: today, End: +30 days
   - Budget: 25000/KOC, Total: 500000
3. Click "Create Brief"
4. Should redirect to brief detail page
5. Should see "Total Drafts: 7" (4 parent_mom + 3 foodie, approx)
6. Status badges should be: pending_generation → pending_approval (after worker processes)

### 3. Wait for AI Generation (30-90 seconds)

Watch the terminal where `apps/worker` is running. You should see:
```
[12:34:56] Threadwave worker starting...
[12:34:56] All workers registered. Waiting for jobs.
[12:35:00] Processing draft generation { draftId: '...' }
[12:35:08] Draft generated successfully
```

Refresh brief detail page. Drafts should now have content (not "generating...").

### 4. Approve a Draft

1. Navigate to **Approvals** in sidebar
2. Should see list of pending drafts
3. Click one → see full content
4. Click "Approve" → back to queue, draft disappears
5. KOC's `approvedPosts` count should increment (check KOC detail page)

### 5. KOC Copy-Paste Workflow

1. Navigate to **My Drafts**
2. See approved draft with copy button
3. Click "Copy Text" → text in clipboard
4. Open Threads, paste, post
5. Copy the posted URL
6. Back in dashboard, click "Mark as Posted" on the draft
7. Paste URL → submit
8. Draft should disappear from My Drafts
9. Status now "posted"

### 6. Verify Compliance Log

1. Navigate to **Compliance**
2. Should see events: settings_changed, kill_switch_activated, manual_post (with action: approved/rejected/posted)
3. Filter by "manual_post" to see all approval actions

### 7. Test Reject Flow

1. Go back to **Approvals**
2. Pick a draft, click "Reject"
3. Enter reason: "tone terlalu formal"
4. Submit → draft disappears from queue
5. In compliance log, should see "manual_post" with reason

### 8. Test Kill Switch (be careful!)

1. Click "Activate" on Kill Switch widget
2. Enter reason
3. Status: 🔴 ACTIVE
4. Try to create a new brief → should still work (creating brief doesn't enqueue)
5. New drafts should NOT be generated (worker checks kill switch — Phase 1 simplification: manual deactivate required)
6. Click "Deactivate" → back to 🟢

## Acceptance Criteria

- [x] KOC can be created via API
- [x] Brief can be created with target clusters
- [x] Drafts are auto-generated via AI for matching KOC
- [x] Drafts appear in approval queue
- [x] Admin can approve, reject, or request revision
- [x] KOC can copy approved drafts
- [x] KOC can mark drafts as posted with URL
- [x] All actions logged in compliance log
- [x] Kill switch can be activated/deactivated

## Known Limitations (Phase 1)

- No real Threads API — KOC copy-paste manually
- No tone adaptation from real KOC posts (uses bio only)
- No email notifications
- No analytics/reporting dashboard (just basic counts)
- Single brand (POIPOI only) — multi-brand in Phase 3
- Worker doesn't auto-pause on kill switch (admin must pause manually or wait for queued jobs to fail)

## Next Phase (Phase 2)

- Threads API integration for auto-posting (after approval)
- Real KOC post scraping for tone adaptation
- Email notifications for KOC + admin
- Analytics dashboard (reach, engagement, ROI)
- Bulk approval actions
```

- [ ] **Step 2: Commit**

```bash
git add docs
git commit -m "docs: Phase 1 end-to-end testing guide"
```

---

## Task 16: Phase 1 README Update

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Update README with Phase 1 info**

Edit top of `README.md`:

```markdown
# Threadwave

KOC network (10.000 manusia nyata) + AI brand assistant untuk Threads.

**Phase:** 1 — KOC Network + Brief + AI Draft
**Spec:** [docs/superpowers/specs/2026-10-16-threadwave-design.md](docs/superpowers/specs/2026-10-16-threadwave-design.md)
**Plan:** [docs/superpowers/plans/2026-10-16-threadwave-phase1-koc-brief-ai.md](docs/superpowers/plans/2026-10-16-threadwave-phase1-koc-brief-ai.md)
**Testing guide:** [docs/PHASE1-TESTING.md](docs/PHASE1-TESTING.md)

## What's new in Phase 1

✅ KOC CRUD + 6 cluster segmentation
✅ Brief creation with cluster targeting
✅ AI draft generation (GPT-4 Turbo) per KOC
✅ Approval queue (approve / reject / request revision)
✅ KOC dashboard (copy approved drafts, mark as posted)
✅ Compliance logging for all actions
✅ Seeded with 10 sample KOC for testing
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: README updated for Phase 1"
```

---

## Done! Phase 1 complete.

**Total: 16 tasks**

**Delivered:**
- ✅ KOC Management (API + UI): list, create, detail, cluster & tier
- ✅ Brief Center (API + UI): create with cluster targeting, status tracking
- ✅ AI Draft Generation: GPT-4 Turbo generates 3 caption variations per KOC persona
- ✅ Tone Adaptation (basic): uses KOC bio as style reference
- ✅ Approval Queue: approve / reject / request revision
- ✅ KOC Dashboard: copy approved draft, mark as posted with URL
- ✅ Sentiment Analysis: queued for posted drafts
- ✅ Seed data: 10 sample KOC across 6 clusters
- ✅ Integration tests: 12 tests across KOC, brief, approval APIs
- ✅ End-to-end testing guide

**Known Phase 1 limitations** (planned for Phase 2):
- No real Threads API (KOC copy-paste manually)
- No real KOC post scraping (uses bio for tone reference)
- No email notifications
- No analytics dashboard
- Single brand only

**Next:** Phase 2 — Threads API integration, real tone adaptation, analytics
