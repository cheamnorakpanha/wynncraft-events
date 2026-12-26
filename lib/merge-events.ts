import type { ScheduledWorldEvent } from "@/types/world-events";

export interface TrackedEvent {
  event: ScheduledWorldEvent;
  /** How many responses in a row have left this event out. */
  misses: number;
}

const MAX_MISSES = 1;

/**
 * Updates the list from a new response. An upcoming event that's missing is
 * kept for one response, in case the API left it out by mistake. Missing twice
 * in a row counts as cancelled.
 */
export function mergeEvents(
  tracked: TrackedEvent[],
  incoming: ScheduledWorldEvent[],
  now: number,
): TrackedEvent[] {
  const incomingIds = new Set(incoming.map((event) => event.internalName));
  const missing = tracked
    .filter(
      ({ event, misses }) =>
        !incomingIds.has(event.internalName) &&
        misses < MAX_MISSES &&
        Date.parse(event.schedule) > now,
    )
    .map(({ event, misses }) => ({ event, misses: misses + 1 }));

  return [...incoming.map((event) => ({ event, misses: 0 })), ...missing].sort(
    (a, b) => Date.parse(a.event.schedule) - Date.parse(b.event.schedule),
  );
}
