# Wynncraft Events

See which [Wynncraft](https://wynncraft.com/) world events start next, with live countdowns and alerts.

![The site on a desktop: filters on the left, and cards for the next world events with live countdowns](docs/screenshot.png)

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

![Diagram: the browser asks this site's server for events, the server asks the Wynncraft API when its saved copy has expired, and the page shows countdowns, filters and alerts](docs/how-it-works.svg)

1. The page asks this site's own route, `/api/world-events`.
2. If the saved copy has expired, the server asks the Wynncraft API for a new one. Otherwise it skips to step 4.
3. The API returns every world event, with or without a start time.
4. The server sends back the events that have a start time, soonest first.
5. The page shows them, and asks again when the data expires.

There is no database, and past events aren't kept.

## Wynncraft API

Event data comes from the public [Wynncraft API](https://docs.wynncraft.com/modules/map/list-world-events). This site uses one endpoint:

```
GET https://api.wynncraft.com/v3/map/world-events
```

- **Access:** no API key or account is needed.
- **Rate limit:** 50 requests per minute without a key. Visitors share the saved copy, so the site stays well below this.
- **Caching:** the API refreshes its data every 2 minutes. This site saves each response until the API's own copy expires, so for 2 minutes at most.
- **Start times:** `schedule` is the next start, or `null` if there is none in the next 15 minutes.

An event with a start time looks like this, shortened:

```json
{
  "name": "Haywire Defender",
  "internalName": "822c3aab",
  "difficulty": "MEDIUM",
  "level": 3,
  "length": "SHORT",
  "schedule": "2026-12-31T02:45:00+00:00"
}
```

The full response also has `lore`, `rewardPerLevel`, `requirements` and `location`. See `types/world-events.ts` for the types.

The API sometimes announces an event just seconds before it begins. Those events appear late here too, and their alerts give less warning.

## Structure

- `app/` – pages, with API routes in `app/api/`
- `components/` – React components
- `docs/` – images for this README
- `lib/` – API fetching, alerts and helpers
- `tests/` – automated tests
- `types/` – shared TypeScript types

## Built with

Next.js, React, TypeScript and Tailwind CSS.

## License

[MIT](LICENSE). This covers the code in this repository, not Wynncraft's name or event data. This is a fan project, not an official Wynncraft site.
