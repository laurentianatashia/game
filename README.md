# Threadwave

KOC network (10.000 manusia nyata) + AI brand assistant untuk Threads.

**Phase:** 1 — KOC Network + Brief + AI Draft
**Spec:** [docs/superpowers/specs/2026-10-16-threadwave-design.md](docs/superpowers/specs/2026-10-16-threadwave-design.md)
**Plan Phase 0:** [docs/superpowers/plans/2026-10-16-threadwave-phase0-foundation.md](docs/superpowers/plans/2026-10-16-threadwave-phase0-foundation.md)
**Plan Phase 1:** [docs/superpowers/plans/2026-10-17-threadwave-phase1-koc-brief-ai.md](docs/superpowers/plans/2026-10-17-threadwave-phase1-koc-brief-ai.md)
**Testing guide:** [docs/PHASE1-TESTING.md](docs/PHASE1-TESTING.md)

## What's in Phase 1

- KOC CRUD + 6 cluster segmentation
- Brief creation dengan cluster targeting
- AI draft generation (GPT-4 Turbo) per KOC
- Approval queue (approve / reject / request revision)
- KOC dashboard (copy approved drafts, mark as posted)
- Compliance logging untuk semua actions
- Seed 10 sample KOC untuk testing

## Stack

- **Frontend:** Next.js 14, TypeScript, TailwindCSS
- **Backend:** Fastify, Prisma, PostgreSQL
- **Queue:** BullMQ, Redis
- **AI:** OpenAI + Anthropic SDK (used in Phase 1+)
- **Monorepo:** pnpm workspaces, Turborepo

## Setup

### Prerequisites

- Node.js 20+
- pnpm 8+ (`corepack enable && corepack prepare pnpm@8 --activate`)
- Docker + Docker Compose

### First-time setup

```bash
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

# Create admin user (in Prisma Studio)
pnpm prisma studio
# Insert user with:
#   email: admin@threadwave.local
#   passwordHash: <bcrypt hash of 'changeme123'>
#   name: Admin
#   role: admin
#   active: true

# Start all apps
cd ../..
pnpm dev
```

### Generate bcrypt hash

```bash
cd apps/api
pnpm exec node -e "console.log(require('bcryptjs').hashSync('changeme123', 10))"
```

### URLs

- Web: http://localhost:3000
- API: http://localhost:3001
- Prisma Studio: http://localhost:5555 (run `pnpm prisma studio` in apps/api)

### Default credentials (test only)

- Email: `admin@threadwave.local`
- Password: `changeme123`

## What works in Phase 0

- User authentication (login/logout/me)
- Brand settings (view/update with compliance logging)
- Compliance event log (all actions recorded)
- Kill switch (global on/off with reason)
- Next.js dashboard shell (sidebar, layout)
- Basic settings UI
- Basic compliance log UI
- Worker app connected to Redis (no jobs yet)

## What comes in Phase 1+

- KOC recruitment, verification, segmentation (100 KOC pilot)
- Brief center + AI draft generator
- Approval queue + tone adapter
- AI brand assistant (mention monitor, auto-reply)
- Threads API integration

See spec for full roadmap.

## Project structure

```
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
```

## Commands

```bash
pnpm dev          # Run all apps in dev mode
pnpm build        # Build all apps
pnpm test         # Run all tests
pnpm typecheck    # Type check all apps
pnpm lint         # Lint all apps
```

Per-app:
```bash
cd apps/api
pnpm dev
pnpm test
pnpm prisma studio
pnpm prisma migrate dev
```

## License

Internal — POIPOI Brand & Marketing.
