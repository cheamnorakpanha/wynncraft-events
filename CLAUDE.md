# wynncraft-events

Tracks upcoming Wynncraft world events. World events only, for now: don't add
other event types.

@AGENTS.md

## Data

- Source: `GET https://api.wynncraft.com/v3/map/world-events`
- `schedule` is the start time. It covers only the next 15 minutes and can be
  `null`, meaning no start is scheduled.
- Responses are cached for 2 minutes, or less if the API's own copy expires
  sooner (see `lib/world-events.ts`).
- The browser calls our server route, `/api/world-events`, never Wynncraft
  directly.
- No database and no past runs.

## Structure

- `app/` – pages and API routes
- `components/` – React components
- `lib/` – API fetching and helpers
- `types/` – shared types, based on real API responses

## Commands

Use pnpm, not npm.

- `pnpm install` – install packages
- `pnpm dev` – run at http://localhost:3000
- `pnpm build` – production build
- `pnpm lint` – lint
- `pnpm test` – automated tests, with mock data

## Git

- Work on the `develop` branch.
- Commit in small steps.
- Before pushing to `develop` or `main`, ask for confirmation first, every time.
- Never force push.
