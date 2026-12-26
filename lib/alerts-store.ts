/** Alert choices, kept in localStorage and shared between open tabs. */

export interface AlertEvent {
  /** The event's internalName, which stays the same for every run. */
  id: string;
  name: string;
}

const ALERTS_KEY = "wynncraft-events:alerts";
const ASKED_KEY = "wynncraft-events:asked-permission";
const NOTIFIED_KEY = "wynncraft-events:notified-runs";
const FORGET_AFTER_MS = 60 * 60 * 1000;

const NO_ALERTS: AlertEvent[] = [];
const listeners = new Set<() => void>();
// Used when the browser doesn't allow localStorage. Lasts until a reload.
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

function parse(raw: string | null): unknown {
  try {
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

let cachedRaw: string | null = null;
let cachedAlerts = NO_ALERTS;

export function getAlerts(): AlertEvent[] {
  const raw = read(ALERTS_KEY);
  if (raw !== cachedRaw) {
    const value = parse(raw);
    cachedRaw = raw;
    cachedAlerts = Array.isArray(value)
      ? value.filter(
          (item): item is AlertEvent =>
            typeof item?.id === "string" && typeof item?.name === "string",
        )
      : NO_ALERTS;
  }
  return cachedAlerts;
}

export function getServerAlerts(): AlertEvent[] {
  return NO_ALERTS;
}

export function subscribeToAlerts(listener: () => void): () => void {
  listeners.add(listener);
  // Fires when another tab changes the choices.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setAlert(alert: AlertEvent, isOn: boolean) {
  const others = getAlerts().filter(({ id }) => id !== alert.id);
  write(ALERTS_KEY, JSON.stringify(isOn ? [...others, alert] : others));
  listeners.forEach((listener) => listener());
}

/** True the first time only, so the permission question appears once. */
export function claimPermissionQuestion(): boolean {
  if (read(ASKED_KEY) !== null) return false;
  write(ASKED_KEY, "true");
  return true;
}

/**
 * True for the first caller for this run, and false ever after. The lock stops
 * two open tabs from both being first.
 */
export async function claimRun(
  id: string,
  startsAt: number,
  now: number,
): Promise<boolean> {
  const claim = () => {
    const value = parse(read(NOTIFIED_KEY));
    const runs: Record<string, number> =
      typeof value === "object" && value !== null
        ? (value as Record<string, number>)
        : {};
    const key = `${id}@${startsAt}`;
    if (key in runs) return false;
    const recent = Object.entries(runs).filter(
      ([, start]) => start > now - FORGET_AFTER_MS,
    );
    write(
      NOTIFIED_KEY,
      JSON.stringify({ ...Object.fromEntries(recent), [key]: startsAt }),
    );
    return true;
  };
  return navigator.locks
    ? navigator.locks.request(NOTIFIED_KEY, claim)
    : claim();
}
