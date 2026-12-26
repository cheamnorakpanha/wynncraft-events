import { WorldEventDetails } from "@/components/world-event-details";
import { formatCountdown, formatLabel } from "@/lib/format";
import type { ScheduledWorldEvent } from "@/types/world-events";

const difficultyColors: Record<ScheduledWorldEvent["difficulty"], string> = {
  EASY: "text-green-700 dark:text-green-400",
  MEDIUM: "text-amber-700 dark:text-amber-400",
  HARD: "text-red-700 dark:text-red-400",
};

export function WorldEventCard({
  event,
  now,
  isNext,
  className = "",
}: {
  event: ScheduledWorldEvent;
  now: number;
  /** Highlights the card as one of the next events to start. */
  isNext: boolean;
  className?: string;
}) {
  return (
    <li
      className={`rounded-lg border p-4 ${
        isNext
          ? "border-foreground/50 bg-foreground/5 sm:p-5"
          : "border-foreground/15"
      } ${className}`}
    >
      <p>
        <span className="block text-xs text-foreground/70">
          {isNext ? "Next up, starts in" : "Starts in"}
        </span>
        <time
          dateTime={event.schedule}
          className={`font-bold tabular-nums ${isNext ? "text-4xl" : "text-2xl"}`}
        >
          {formatCountdown(Date.parse(event.schedule) - now)}
        </time>
      </p>
      <h2 className={`mt-2 font-semibold ${isNext ? "text-xl" : "text-lg"}`}>
        {event.name}
      </h2>
      <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
        <span>Level {event.level}</span>
        <span className={difficultyColors[event.difficulty]}>
          {formatLabel(event.difficulty)}
        </span>
        <span>{formatLabel(event.length)} length</span>
      </p>
      <WorldEventDetails event={event} />
    </li>
  );
}
