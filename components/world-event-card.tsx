import { AlertBell } from "@/components/alert-bell";
import { EventArt } from "@/components/event-art";
import {
  DifficultyIcon,
  HourglassIcon,
  ShieldIcon,
} from "@/components/icons";
import { WorldEventDetails } from "@/components/world-event-details";
import { formatCountdown, formatLabel } from "@/lib/format";
import type { ScheduledWorldEvent } from "@/types/world-events";

const difficultyLevels: Record<string, 1 | 2 | 3 | undefined> = {
  EASY: 1,
  MEDIUM: 2,
  HARD: 3,
};

export function WorldEventCard({
  event,
  now,
  isNext,
  isSoon,
  isWide,
  isAlertOn,
  onToggleAlert,
  className = "",
}: {
  event: ScheduledWorldEvent;
  now: number;
  /** Shows a larger countdown for the next events to start. */
  isNext: boolean;
  /** Highlights the card in green. */
  isSoon: boolean;
  /** The card fills the row, so the name goes beside the countdown. */
  isWide: boolean;
  isAlertOn: boolean;
  onToggleAlert: () => void;
  className?: string;
}) {
  const remaining = Date.parse(event.schedule) - now;
  const difficultyLevel = difficultyLevels[event.difficulty ?? ""];

  return (
    <li
      className={`notice px-5 pb-5 ${isNext ? "sm:px-7 sm:pb-7" : ""} ${
        isSoon ? "notice-soon" : ""
      } ${className}`}
    >
      <EventArt event={event} className={isWide ? "h-20 sm:h-28" : "h-20"} />
      <div
        className={`grid ${isWide ? "pt-24 sm:pt-32" : "pt-24"} grid-cols-[1fr_auto] gap-x-3 gap-y-4 ${
          isWide ? "sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-x-8" : ""
        }`}
      >
        <p>
          <span className="block text-base text-muted">Starts in</span>
          <time
            dateTime={event.schedule}
            className={`block leading-none font-extrabold lining-nums tabular-nums ${
              isWide
                ? "text-6xl sm:text-8xl"
                : isNext
                  ? "text-6xl"
                  : "text-5xl"
            } ${isSoon ? "text-accent" : ""}`}
          >
            {formatCountdown(remaining)}
          </time>
        </p>
        <p
          className={`flex flex-col items-center text-base text-muted ${
            isWide ? "sm:order-last" : ""
          }`}
        >
          Level{" "}
          <span className="relative flex size-14 items-center justify-center pb-1 text-2xl font-extrabold text-foreground lining-nums">
            <ShieldIcon />
            <span className="relative">{event.level ?? "?"}</span>
          </span>
        </p>
        <div
          className={`col-span-2 ${
            isWide ? "sm:col-span-1 sm:border-l-2 sm:border-line sm:pl-8" : ""
          }`}
        >
          <h3
            className={`font-heading leading-tight font-semibold ${
              isWide ? "text-3xl sm:text-4xl" : isNext ? "text-3xl" : "text-2xl"
            }`}
          >
            {event.name}
          </h3>
          <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
            {event.difficulty !== null && (
              <span className="flex items-center gap-2">
                {difficultyLevel && <DifficultyIcon level={difficultyLevel} />}
                {formatLabel(event.difficulty)}
              </span>
            )}
            {event.length !== null && (
              <span className="flex items-center gap-2">
                <HourglassIcon />
                {formatLabel(event.length)} length
              </span>
            )}
          </p>
        </div>
      </div>
      <WorldEventDetails event={event} />
      <AlertBell
        eventName={event.name}
        isOn={isAlertOn}
        onToggle={onToggleAlert}
        className="absolute top-4 right-5"
      />
    </li>
  );
}
