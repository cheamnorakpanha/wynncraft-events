# Wynncraft Events

See which Wynncraft world events start next, with live countdowns and alerts.

## Features

- Upcoming world events, soonest first, with live countdowns
- Details for each event: level, difficulty, length, location, requirements and rewards
- Filters for name, level, difficulty and length
- A bell on each event that alerts you 1 minute before it starts, with an optional chime
- Works on desktop and phones

Alerts only work while the site is open in a tab. Your choices are saved in your browser.

## Getting started

You need [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io). If you don't have pnpm, run `corepack enable` first.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000. No environment variables are needed.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run the site locally |
| `pnpm build` | Make a production build |
| `pnpm start` | Run the production build |
| `pnpm test` | Run the tests, with mock data |
| `pnpm lint` | Check the code style |

## How it works

Events come from the Wynncraft API, `GET https://api.wynncraft.com/v3/map/world-events`. The browser only calls this site's own route, `/api/world-events`, which caches the response for up to 2 minutes, until the API's own copy expires.

The API only lists starts in the next 15 minutes, and sometimes announces an event just seconds before it begins. Those events appear late here too, and their alerts give less warning.

There is no database, and past events aren't kept.

## Structure

- `app/` – pages, with API routes in `app/api/`
- `components/` – React components
- `lib/` – API fetching, alerts and helpers
- `tests/` – automated tests
- `types/` – shared TypeScript types

## Built with

Next.js, React, TypeScript and Tailwind CSS.
