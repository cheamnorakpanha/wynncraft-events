import { WorldEventDetails } from "@/components/world-event-details";
import { formatCountdown, formatLabel } from "@/lib/format";
import type { ScheduledWorldEvent } from "@/types/world-events";

const SOON_MS = 3 * 60 * 1000;

export function WorldEventCard({
  event,
  now,
  isNext,
  className = "",
}: {
  event: ScheduledWorldEvent;
  now: number;
  /** Shows a larger countdown for the next events to start. */
  isNext: boolean;
  className?: string;
}) {
  const remaining = Date.parse(event.schedule) - now;
  const isSoon = remaining < SOON_MS;

  return (
    <li
      className={`notice p-5 ${isNext ? "sm:p-6" : ""} ${
        isSoon ? "notice-soon" : ""
      } ${className}`}
    >
      <p>
        <span className="block text-base text-muted">
          {isNext ? "Next up, starts in" : "Starts in"}
        </span>
        <time
          dateTime={event.schedule}
          className={`block leading-none font-extrabold lining-nums tabular-nums ${
            isNext ? "text-7xl" : "text-5xl"
          } ${isSoon ? "text-accent" : ""}`}
        >
          {formatCountdown(remaining)}
        </time>
      </p>
      <h2
        className={`mt-3 font-heading leading-tight font-semibold ${
          isNext ? "text-3xl" : "text-2xl"
        }`}
      >
        {event.name}
      </h2>
      <p className="mt-1 flex flex-wrap gap-x-4 lining-nums">
        <span>Level {event.level}</span>
        <span>{formatLabel(event.difficulty)}</span>
        <span>{formatLabel(event.length)} length</span>
      </p>
      <WorldEventDetails event={event} />
    </li>
  );
}
