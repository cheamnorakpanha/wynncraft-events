"use client";

import { useCallback, useEffect, useState } from "react";
import { WorldEventCard } from "@/components/world-event-card";
import type {
  ScheduledWorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

const REFRESH_INTERVAL_MS = 2 * 60 * 1000;

async function fetchWorldEvents(): Promise<ScheduledWorldEvent[]> {
  const response = await fetch("/api/world-events", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`World events request failed with ${response.status}`);
  }
  const data: WorldEventsResponse = await response.json();
  return data.events;
}

export function WorldEventsList() {
  const [events, setEvents] = useState<ScheduledWorldEvent[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(0);

  const load = useCallback(async () => {
    try {
      const loaded = await fetchWorldEvents();
      setNow(Date.now());
      setEvents(loaded);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request
    load();
    const timer = setInterval(load, REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  function retry() {
    setFailed(false);
    load();
  }

  if (!events) {
    return failed ? (
      <div role="alert">
        <p>Couldn&apos;t load world events.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-3 cursor-pointer rounded-md border border-foreground/30 px-3 py-1.5 text-sm font-medium hover:bg-foreground/5"
        >
          Try again
        </button>
      </div>
    ) : (
      <p role="status">Loading world events…</p>
    );
  }

  const upcoming = events.filter((event) => Date.parse(event.schedule) > now);

  return (
    <>
      {failed && (
        <p role="alert" className="mb-4 text-sm">
          Couldn&apos;t refresh, so this list may be out of date. Trying again
          within 2 minutes.
        </p>
      )}
      {upcoming.length === 0 ? (
        <p role="status">Nothing starting soon.</p>
      ) : (
        <ul className="space-y-3">
          {upcoming.map((event) => (
            <WorldEventCard
              key={`${event.internalName}-${event.schedule}`}
              event={event}
              now={now}
            />
          ))}
        </ul>
      )}
    </>
  );
}
