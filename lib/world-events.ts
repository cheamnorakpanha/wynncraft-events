import { cacheLife } from "next/cache";
import type {
  ScheduledWorldEvent,
  WorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

const API_URL = "https://api.wynncraft.com/v3/map/world-events";

/** Events that have a start time, soonest first. Cached for 2 minutes. */
export async function getScheduledWorldEvents(): Promise<WorldEventsResponse> {
  "use cache";
  // `expire` is a hard limit: past it, a request waits for fresh data instead
  // of getting an old list whose events have all started. It has to be longer
  // than `revalidate`, hence 119.
  cacheLife({ stale: 30, revalidate: 119, expire: 120 });

  const response = await fetch(API_URL, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Wynncraft API responded with ${response.status}`);
  }

  const events: WorldEvent[] = await response.json();
  return {
    events: events
      .filter((event): event is ScheduledWorldEvent => event.schedule !== null)
      .sort((a, b) => Date.parse(a.schedule) - Date.parse(b.schedule)),
    fetchedAt: new Date().toISOString(),
  };
}
