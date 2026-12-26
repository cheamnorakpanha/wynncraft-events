"use client";

import { useEffect, useState } from "react";
import { WorldEventCard } from "@/components/world-event-card";
import type {
  ScheduledWorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

export function WorldEventsList() {
  const [events, setEvents] = useState<ScheduledWorldEvent[] | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/world-events", { cache: "no-store" });
      if (!response.ok) return;
      const data: WorldEventsResponse = await response.json();
      setNow(Date.now());
      setEvents(data.events);
    }

    load();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!events) return null;

  const upcoming = events.filter((event) => Date.parse(event.schedule) > now);

  return (
    <ul className="space-y-3">
      {upcoming.map((event) => (
        <WorldEventCard
          key={`${event.internalName}-${event.schedule}`}
          event={event}
          now={now}
        />
      ))}
    </ul>
  );
}
