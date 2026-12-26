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
const SOON_MS = 3 * 60 * 1000;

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

/** Column spans on the 6-column grid. */
function getCardSpan(isNext: boolean, nextCount: number): string {
  if (isNext && nextCount === 1) return "sm:col-span-6";
  if (isNext && nextCount === 2) return "sm:col-span-3";
  return "sm:col-span-3 lg:col-span-2";
}

function SectionHeading({ title, note }: { title: string; note?: string }) {
  return (
    <li className="mt-6 flex flex-wrap items-baseline gap-x-3 first:mt-0 sm:col-span-6">
      <h2 className="font-heading text-3xl leading-tight font-semibold sm:text-4xl">
        {title}
      </h2>
      {note && <p className="text-muted lining-nums">{note}</p>}
    </li>
  );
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
  const isSoon = (event: ScheduledWorldEvent) =>
    Date.parse(event.schedule) - now < SOON_MS;
  // Several events often start at the same minute, so "next" can be a group.
  const nextCount = upcoming.filter(
    (event) => event.schedule === upcoming[0].schedule,
  ).length;
  const rest = upcoming.slice(nextCount);
  const sections = [
    { title: "Next up", events: upcoming.slice(0, nextCount) },
    {
      title: "Starting soon",
      note: "In under 3 minutes",
      events: rest.filter(isSoon),
    },
    {
      title: "Starting later",
      note: "In 3 minutes or more",
      events: rest.filter((event) => !isSoon(event)),
    },
  ].filter((section) => section.events.length > 0);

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
          {/* One flat list, so a card keeps its open details when it moves
              to another section. */}
          {sections.flatMap(({ title, note, events }, sectionIndex) => {
            const isNext = sectionIndex === 0;
            return [
              <SectionHeading key={title} title={title} note={note} />,
              ...events.map((event) => (
                <WorldEventCard
                  key={`${event.internalName}-${event.schedule}`}
                  event={event}
                  now={now}
                  isNext={isNext}
                  isSoon={isSoon(event)}
                  isWide={isNext && nextCount === 1}
                  className={getCardSpan(isNext, nextCount)}
                />
              )),
            ];
          })}
        </ul>
      )}
    </>
  );
}
