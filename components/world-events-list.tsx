"use client";

import { useEffect, useState } from "react";
import { WorldEventCard } from "@/components/world-event-card";
import type {
  ScheduledWorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

const RETRY_DELAY_MS = 60 * 1000;
const MIN_REFRESH_MS = 10 * 1000;
const MAX_REFRESH_MS = 2 * 60 * 1000;

async function fetchWorldEvents(): Promise<WorldEventsResponse> {
  const response = await fetch("/api/world-events", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`World events request failed with ${response.status}`);
  }
  return response.json();
}

/** Just after the data expires, spread out so visitors don't all ask at once. */
function getRefreshDelay(expiresAt: number): number {
  // The limits keep refreshing sensible if the visitor's clock is wrong.
  const untilExpiry = Math.min(
    MAX_REFRESH_MS,
    Math.max(MIN_REFRESH_MS, expiresAt - Date.now()),
  );
  return untilExpiry + 1000 + Math.random() * 2000;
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
  // Changing this restarts loading, for the "Try again" button.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function load() {
      let delay = RETRY_DELAY_MS;
      try {
        const data = await fetchWorldEvents();
        if (cancelled) return;
        setNow(Date.now());
        setEvents(data.events);
        setFailed(false);
        delay = getRefreshDelay(data.expiresAt);
      } catch {
        if (cancelled) return;
        setFailed(true);
      }
      timer = setTimeout(load, delay);
    }

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [attempt]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  function retry() {
    setFailed(false);
    setAttempt((current) => current + 1);
  }

  if (!events) {
    return failed ? (
      <div role="alert">
        <p>Couldn&apos;t load world events.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-4 cursor-pointer bg-accent px-5 py-2.5 font-bold text-background hover:bg-foreground"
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
        <p role="alert" className="mb-4">
          Couldn&apos;t refresh, so this list may be out of date. Trying again
          in a minute.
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
              isWide={index === 0 && nextCount === 1}
              className={getCardSpan(index, nextCount)}
            />
          ))}
        </ul>
      )}
    </>
  );
}
