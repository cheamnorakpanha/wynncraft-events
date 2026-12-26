import { useEffect, useState } from "react";
import { mergeEvents, type TrackedEvent } from "@/lib/merge-events";
import { startTicker } from "@/lib/ticker";
import type {
  ScheduledWorldEvent,
  WorldEventFilterOptions,
  WorldEventsResponse,
} from "@/types/world-events";

const SECOND = 1000;
const REQUEST_TIMEOUT_MS = 15 * SECOND;
const FIRST_RETRY_MS = 10 * SECOND;
const RETRY_MS = 60 * SECOND;
const MIN_REFRESH_MS = 10 * SECOND;
const MAX_REFRESH_MS = 120 * SECOND;

async function fetchWorldEvents(): Promise<WorldEventsResponse> {
  // Without a time limit, one stuck request would stop all later refreshes.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch("/api/world-events", {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`World events request failed with ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

/** Just after the data expires, spread out so visitors don't all ask at once. */
function getRefreshDelay(expiresAt: number): number {
  // The limits keep refreshing sensible if the visitor's clock is wrong.
  const untilExpiry = Math.min(
    MAX_REFRESH_MS,
    Math.max(MIN_REFRESH_MS, expiresAt - Date.now()),
  );
  return untilExpiry + SECOND + Math.random() * 2 * SECOND;
}

/** Loads the scheduled events, keeps them fresh, and ticks every second. */
export function useWorldEvents() {
  const [events, setEvents] = useState<ScheduledWorldEvent[] | null>(null);
  const [filterOptions, setFilterOptions] = useState<WorldEventFilterOptions>({
    difficulties: [],
    lengths: [],
  });
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(0);
  // Changing this restarts loading, for the "Try again" button.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let isLoading = false;
    let nextLoadAt = 0;
    let failures = 0;
    let lastExpiresAt = 0;
    let tracked: TrackedEvent[] = [];

    async function load() {
      isLoading = true;
      try {
        const data = await fetchWorldEvents();
        if (cancelled) return;
        // The same cached response twice isn't new evidence of a missing event.
        if (data.expiresAt !== lastExpiresAt) {
          tracked = mergeEvents(tracked, data.events, Date.now());
          lastExpiresAt = data.expiresAt;
        }
        failures = 0;
        nextLoadAt = Date.now() + getRefreshDelay(data.expiresAt);
        setNow(Date.now());
        setEvents(tracked.map(({ event }) => event));
        setFilterOptions(data.filterOptions);
        setFailed(false);
      } catch {
        if (cancelled) return;
        // Keep the last good list.
        failures += 1;
        nextLoadAt = Date.now() + (failures === 1 ? FIRST_RETRY_MS : RETRY_MS);
        setFailed(true);
      } finally {
        isLoading = false;
      }
    }

    // Checking the clock, rather than one long timer, means a refresh that came
    // due while the computer slept or the tab was paused happens right away.
    function tick() {
      setNow(Date.now());
      if (!isLoading && Date.now() >= nextLoadAt) load();
    }

    load();
    const stopTicker = startTicker(tick);
    return () => {
      cancelled = true;
      stopTicker();
    };
  }, [attempt]);

  function retry() {
    setFailed(false);
    setAttempt((current) => current + 1);
  }

  return { events, filterOptions, failed, now, retry };
}
