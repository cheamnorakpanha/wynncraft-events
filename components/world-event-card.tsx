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
}: {
  event: ScheduledWorldEvent;
  now: number;
}) {
  return (
    <li className="rounded-lg border border-foreground/15 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{event.name}</h2>
          <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
            <span>Level {event.level}</span>
            <span className={difficultyColors[event.difficulty]}>
              {formatLabel(event.difficulty)}
            </span>
            <span>{formatLabel(event.length)} length</span>
          </p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-xs text-foreground/70">Starts in</span>
          <time
            dateTime={event.schedule}
            className="text-2xl font-bold tabular-nums"
          >
            {formatCountdown(Date.parse(event.schedule) - now)}
          </time>
        </p>
      </div>
      <WorldEventDetails event={event} />
    </li>
  );
}
