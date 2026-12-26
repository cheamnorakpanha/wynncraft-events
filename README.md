# wynncraft-events

A Next.js (App Router) + TypeScript + Tailwind CSS project. It lists upcoming Wynncraft world events, soonest first, with live countdowns, and the active guild season. World event data comes from the Wynncraft API (`/v3/map/world-events`), which refreshes every 2 minutes; `app/api/world-events` caches it until it expires. The season comes from `/v3/guild/seasons`, cached for 10 minutes by `app/api/guild-season`.

## Getting started

This project uses [pnpm](https://pnpm.io). If you don't have it, run `corepack enable` first.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

Other scripts: `pnpm build`, `pnpm start`, `pnpm lint`.

## Structure

- `app/` – pages, with API routes in `app/api/`
- `components/` – React components
- `lib/` – API fetching and helpers
- `types/` – shared TypeScript types
