# wynncraft-events

A Next.js (App Router) + TypeScript + Tailwind CSS project. It lists upcoming Wynncraft world events, soonest first, with live countdowns. Data comes from the Wynncraft API (`/v3/map/world-events`), cached for 2 minutes by `app/api/world-events`.

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Structure

- `app/` – pages, with API routes in `app/api/`
- `components/` – React components
- `lib/` – API fetching and helpers
- `types/` – shared TypeScript types
