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

/**
 * Column spans on the 6-column grid. All cards share one list, so a card keeps
 * its open details when it moves up to "next".
 */
function getCardSpan(index: number, nextCount: number): string {
  if (index < nextCount) {
    if (nextCount === 1) return "sm:col-span-6";
    if (nextCount === 2) return "sm:col-span-3";
    return "sm:col-span-3 lg:col-span-2";
  }
  // The first later event always starts a new row.
  return index === nextCount
    ? "sm:col-span-3 sm:col-start-1 lg:col-span-2 lg:col-start-1"
    : "sm:col-span-3 lg:col-span-2";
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
  // Several events often start at the same minute, so "next" can be a group.
  const nextCount = upcoming.filter(
    (event) => event.schedule === upcoming[0].schedule,
  ).length;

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
        <ul className="grid grid-cols-1 items-start gap-4 sm:grid-cols-6">
          {upcoming.map((event, index) => (
            <WorldEventCard
              key={`${event.internalName}-${event.schedule}`}
              event={event}
              now={now}
              isNext={index < nextCount}
              className={getCardSpan(index, nextCount)}
            />
          ))}
        </ul>
      )}
    </>
  );
}
