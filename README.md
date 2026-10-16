# Threadwave

KOC network + AI brand assistant untuk Threads.

## Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm dev
```

## Structure

- `apps/web` - Next.js dashboard
- `apps/api` - Fastify backend
- `apps/worker` - Background job processor
- `packages/shared` - Shared TypeScript types

See `docs/superpowers/specs/2026-10-16-threadwave-design.md`.
