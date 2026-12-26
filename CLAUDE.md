# wynncraft-events

Tracks upcoming Wynncraft world events and the active guild season. Only these
two, for now: don't add other event types.

@AGENTS.md

## World events

- Source: `GET https://api.wynncraft.com/v3/map/world-events`
- `schedule` is the start time. It covers only the next 15 minutes and can be
  `null`, meaning no start is scheduled.
- Responses are cached for 2 minutes, or less if the API's own copy expires
  sooner (see `lib/world-events.ts`).

## Guild seasons

- Source: `GET https://api.wynncraft.com/v3/guild/seasons`, keyed by season
  name. It returns only seasons that have already started.
- Responses are cached for 10 minutes (see `lib/guild-seasons.ts`).
- The start field is `startDate`, not `initDate` as the docs say. `endDate` can
  be `null`.
- Show only the active season, never past ones.

## Rules

- The browser calls our server routes, `/api/world-events` and
  `/api/guild-season`, never Wynncraft directly.
- No database and no past runs.

## Structure

`app/` pages and API routes, `components/`, `lib/` API fetching and helpers,
`types/` based on real API responses.

## Commands

Use pnpm, not npm.

- `pnpm install` – install packages
- `pnpm dev` – run at http://localhost:3000
- `pnpm build` – production build
- `pnpm lint` – lint

## Git

- Work on the `develop` branch.
- Commit in small steps.
- Never force push.
