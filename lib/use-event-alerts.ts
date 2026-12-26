import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  claimChime,
  claimPermissionQuestion,
  claimRun,
  getAlerts,
  getIsSoundOn,
  getServerAlerts,
  getServerIsSoundOn,
  setAlert,
  setIsSoundOn,
  subscribeToAlerts,
  type AlertEvent,
} from "@/lib/alerts-store";
import { isSoundReady, playChime, unlockSound } from "@/lib/chime";
import type { ScheduledWorldEvent } from "@/types/world-events";

const ALERT_BEFORE_MS = 60 * 1000;

export interface PageMessage {
  id: string;
  text: string;
}

/** Why browser notifications can't be used, or null when they can. */
function getProblem(): string | null {
  if (typeof Notification === "undefined") {
    return "This browser doesn't support notifications here, so alerts will appear on this page instead.";
  }
  if (Notification.permission === "denied") {
    return "Notifications are blocked for this site, so alerts will appear on this page instead. You can allow them in your browser's site settings.";
  }
  if (Notification.permission === "default") {
    return "Notifications aren't allowed yet, so alerts will appear on this page instead. You can allow them in your browser's site settings.";
  }
  return null;
}

/** Returns false when the browser refuses, as Chrome on Android does. */
function sendNotification(
  title: string,
  tag: string,
  silent: boolean,
): boolean {
  try {
    const notification = new Notification(title, { tag, silent });
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}

function describeStart(name: string, remaining: number): string {
  const seconds = Math.ceil(remaining / 1000);
  if (seconds >= 55) return `${name} starts in 1 minute`;
  return `${name} starts in ${seconds} ${seconds === 1 ? "second" : "seconds"}`;
}

/** Pass every upcoming event, not the filtered ones, so hidden cards count. */
export function useEventAlerts(
  events: ScheduledWorldEvent[] | null,
  now: number,
) {
  const alerts = useSyncExternalStore(
    subscribeToAlerts,
    getAlerts,
    getServerAlerts,
  );
  const isSoundOn = useSyncExternalStore(
    subscribeToAlerts,
    getIsSoundOn,
    getServerIsSoundOn,
  );
  const [messages, setMessages] = useState<PageMessage[]>([]);
  const [isRefused, setIsRefused] = useState(false);
  const hasExplained = useRef(false);

  function showMessage(message: PageMessage) {
    setMessages((current) => [
      ...current.filter(({ id }) => id !== message.id),
      message,
    ]);
  }

  useEffect(() => {
    window.addEventListener("click", unlockSound, true);
    window.addEventListener("keydown", unlockSound, true);
    return () => {
      window.removeEventListener("click", unlockSound, true);
      window.removeEventListener("keydown", unlockSound, true);
    };
  }, []);

  useEffect(() => {
    async function alertFor(event: ScheduledWorldEvent) {
      const startsAt = Date.parse(event.schedule);
      if (!(await claimRun(event.internalName, startsAt, Date.now()))) return;

      const canChime = getIsSoundOn() && (await isSoundReady());
      if (canChime && (await claimChime(Date.now()))) playChime();
      // Leave the system's own sound on only as a stand-in for our chime.
      const isSilent = canChime || !getIsSoundOn();

      const text = describeStart(event.name, startsAt - Date.now());
      const id = `${event.internalName}@${startsAt}`;
      if (getProblem() === null) {
        if (sendNotification(text, id, isSilent)) return;
        setIsRefused(true);
      }
      showMessage({ id, text: `${text}.` });
    }

    for (const event of events ?? []) {
      const remaining = Date.parse(event.schedule) - now;
      if (
        remaining > 0 &&
        remaining <= ALERT_BEFORE_MS &&
        alerts.some(({ id }) => id === event.internalName)
      ) {
        alertFor(event);
      }
    }
  }, [events, alerts, now]);

  async function toggleAlert(alert: AlertEvent) {
    const isOn = !getAlerts().some(({ id }) => id === alert.id);
    if (
      isOn &&
      typeof Notification !== "undefined" &&
      Notification.permission === "default" &&
      claimPermissionQuestion()
    ) {
      // Ask before turning on, so an alert that's due now can use the answer.
      await Notification.requestPermission();
    }
    setAlert(alert, isOn);

    if (isOn && !hasExplained.current) {
      hasExplained.current = true;
      showMessage({
        id: "explanation",
        text: `Alerts are on. Keep this site open in a tab to get them. ${getProblem() ?? ""}`.trim(),
      });
    }
  }

  async function toggleSound() {
    const isOn = !getIsSoundOn();
    setIsSoundOn(isOn);
    // Play it once, so people know what to listen for.
    if (isOn && (await isSoundReady())) playChime();
  }

  function dismissMessage(id: string) {
    setMessages((current) => current.filter((message) => message.id !== id));
  }

  return {
    alerts,
    toggleAlert,
    isSoundOn,
    toggleSound,
    messages,
    dismissMessage,
    getProblem: () =>
      getProblem() ??
      (isRefused
        ? "This browser doesn't allow notifications from web pages, so alerts will appear on this page instead."
        : null),
  };
}
