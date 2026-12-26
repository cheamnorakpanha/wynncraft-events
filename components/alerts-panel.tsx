import type { AlertEvent } from "@/lib/alerts-store";
import type { PageMessage } from "@/lib/use-event-alerts";

/** Every event with alerts on, including ones that have no card right now. */
export function AlertsPanel({
  alerts,
  problem,
  isSoundOn,
  onTurnOff,
  onToggleSound,
}: {
  alerts: AlertEvent[];
  /** Why browser notifications can't be used, if they can't. */
  problem: string | null;
  isSoundOn: boolean;
  onTurnOff: (alert: AlertEvent) => void;
  onToggleSound: () => void;
}) {
  if (alerts.length === 0) return null;

  return (
    <section aria-labelledby="alerts-on" className="notice p-5">
      <h2
        id="alerts-on"
        className="font-heading text-2xl leading-tight font-semibold"
      >
        Alerts on
      </h2>
      <ul className="mt-2">
        {alerts.map((alert) => (
          <li
            key={alert.id}
            className="flex items-center justify-between gap-3 py-1"
          >
            <span className="min-w-0 leading-snug">{alert.name}</span>
            <button
              type="button"
              aria-label={`Turn off alerts for ${alert.name}`}
              onClick={() => onTurnOff(alert)}
              className="shrink-0 cursor-pointer px-1 py-1.5 text-base font-bold text-accent underline underline-offset-4 hover:text-foreground"
            >
              Turn off
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        role="switch"
        aria-checked={isSoundOn}
        onClick={onToggleSound}
        className="mt-2 flex w-full cursor-pointer items-center justify-between gap-3 border-t border-line pt-3 pb-1"
      >
        Sound
        <span className="flex items-center gap-2 font-bold">
          {isSoundOn ? "On" : "Off"}
          <span
            aria-hidden="true"
            className={`flex h-6 w-11 border-2 p-0.5 ${
              isSoundOn
                ? "justify-end border-accent bg-accent"
                : "border-muted/60 bg-background"
            }`}
          >
            <span
              className={`h-full w-4 ${isSoundOn ? "bg-background" : "bg-muted"}`}
            />
          </span>
        </span>
      </button>
      <p className="mt-2 text-base leading-snug text-muted">
        Keep this site open in a tab to get alerts, 1 minute before each start.
      </p>
      {problem && <p className="mt-2 text-base leading-snug">{problem}</p>}
    </section>
  );
}

/** Alerts shown on the page when browser notifications can't be used. */
export function PageMessages({
  messages,
  onDismiss,
}: {
  messages: PageMessage[];
  onDismiss: (id: string) => void;
}) {
  return (
    <section
      aria-label="Page alerts"
      aria-live="assertive"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-10 mx-auto max-w-lg space-y-2"
    >
      {messages.map(({ id, text }) => (
        <div
          key={id}
          className="pointer-events-auto flex items-start justify-between gap-4 border-4 border-accent bg-panel p-4"
        >
          <p className="leading-snug font-bold lining-nums">{text}</p>
          <button
            type="button"
            onClick={() => onDismiss(id)}
            className="shrink-0 cursor-pointer font-bold text-accent underline underline-offset-4 hover:text-foreground"
          >
            Dismiss
          </button>
        </div>
      ))}
    </section>
  );
}
