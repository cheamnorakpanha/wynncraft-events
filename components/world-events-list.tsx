"use client";

import { useState } from "react";
import { AlertsPanel, PageMessages } from "@/components/alerts-panel";
import { WorldEventCard } from "@/components/world-event-card";
import { WorldEventFilters } from "@/components/world-event-filters";
import { matchesFilters, NO_FILTERS } from "@/lib/filters";
import { useEventAlerts } from "@/lib/use-event-alerts";
import { useWorldEvents } from "@/lib/use-world-events";
import type { ScheduledWorldEvent } from "@/types/world-events";

const SOON_MS = 3 * 60 * 1000;

/** Column spans on the 6-column grid. */
function getCardSpan(isNext: boolean, nextCount: number): string {
  if (isNext && nextCount === 1) return "sm:col-span-6";
  if (isNext && nextCount === 2) return "sm:col-span-3";
  return "sm:col-span-3 xl:col-span-2";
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
  const { events, filterOptions, failed, now, retry } = useWorldEvents();
  const [filters, setFilters] = useState(NO_FILTERS);
  const {
    alerts,
    toggleAlert,
    isSoundOn,
    toggleSound,
    messages,
    dismissMessage,
    getProblem,
  } = useEventAlerts(events, now);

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
  const matching = upcoming.filter((event) => matchesFilters(event, filters));
  // Several events often start at the same minute, so "next" can be a group.
  const nextCount = matching.filter(
    (event) => event.schedule === matching[0].schedule,
  ).length;
  const rest = matching.slice(nextCount);
  const sections = [
    { title: "Next up", events: matching.slice(0, nextCount) },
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
          soon.
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <div className="space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:[scrollbar-width:none]">
          <WorldEventFilters
            filters={filters}
            options={filterOptions}
            onChange={setFilters}
          />
          <AlertsPanel
            alerts={alerts}
            problem={getProblem()}
            isSoundOn={isSoundOn}
            onTurnOff={toggleAlert}
            onToggleSound={toggleSound}
          />
        </div>
        {upcoming.length === 0 ? (
          // After a failed refresh we don't know that, and the alert says so.
          !failed && <p role="status">Nothing starting soon.</p>
        ) : matching.length === 0 ? (
          <p role="status">
            No events match your filters. Change or clear them to see more.
          </p>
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
                    isAlertOn={alerts.some(
                      ({ id }) => id === event.internalName,
                    )}
                    onToggleAlert={() =>
                      toggleAlert({ id: event.internalName, name: event.name })
                    }
                    className={getCardSpan(isNext, nextCount)}
                  />
                )),
              ];
            })}
          </ul>
        )}
      </div>
      <PageMessages messages={messages} onDismiss={dismissMessage} />
    </>
  );
}
