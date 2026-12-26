import { cacheLife } from "next/cache";
import type {
  ScheduledWorldEvent,
  WorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

const API_URL = "https://api.wynncraft.com/v3/map/world-events";

const MAX_CACHE_SECONDS = 120;
const MIN_CACHE_SECONDS = 5;

/** Only for sorting. Values the API adds later are listed after these. */
const VALUE_ORDER = ["EASY", "SHORT", "MEDIUM", "HARD", "LONG"];

/**
 * Events that have a start time, soonest first.
 *
 * The API refreshes its data every 2 minutes and lists many events only about a
 * minute before they start. So we cache until its data expires rather than for
 * a fixed 2 minutes, which would add our delay on top of theirs.
 */
export async function getScheduledWorldEvents(): Promise<WorldEventsResponse> {
  "use cache";

  const response = await fetch(API_URL, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Wynncraft API responded with ${response.status}`);
  }

  const seconds = getRemainingSeconds(response.headers);
  // `expire` is a hard limit: past it, a request waits for fresh data instead
  // of getting an old list. It has to be longer than `revalidate`.
  cacheLife({ stale: 30, revalidate: seconds - 1, expire: seconds });
  const expiresAt = Date.now() + seconds * 1000;

  const events: WorldEvent[] = await response.json();
  return {
    events: events
      .filter((event): event is ScheduledWorldEvent => event.schedule !== null)
      .sort((a, b) => Date.parse(a.schedule) - Date.parse(b.schedule)),
    filterOptions: {
      difficulties: getUniqueValues(events.map((event) => event.difficulty)),
      lengths: getUniqueValues(events.map((event) => event.length)),
    },
    expiresAt,
  };
}

function getUniqueValues(values: (string | null)[]): string[] {
  const rank = (value: string) =>
    VALUE_ORDER.includes(value) ? VALUE_ORDER.indexOf(value) : Infinity;
  return [...new Set(values)]
    .filter((value) => value !== null)
    .sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
}

/** Seconds until the API's own cached copy expires, from its cache headers. */
function getRemainingSeconds(headers: Headers): number {
  const maxAge = /max-age=(\d+)/.exec(headers.get("cache-control") ?? "")?.[1];
  const age = Number(headers.get("age") ?? 0);
  const remaining = Number(maxAge ?? MAX_CACHE_SECONDS) - age;
  if (Number.isNaN(remaining)) return MAX_CACHE_SECONDS;
  return Math.min(MAX_CACHE_SECONDS, Math.max(MIN_CACHE_SECONDS, remaining));
}
