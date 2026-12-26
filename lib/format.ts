import type { WorldEventRequirement } from "@/types/world-events";

/** 65000 -> "1:05", 3665000 -> "1:01:05" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

/** Like formatCountdown, but a day or more reads "49d 22h 6m". */
export function formatLongCountdown(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / 1440);
  if (days < 1) return formatCountdown(ms);
  return `${days}d ${Math.floor((minutes % 1440) / 60)}h ${minutes % 60}m`;
}

/** "MEDIUM" -> "Medium" */
export function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export function formatRequirement(requirement: WorldEventRequirement): string {
  switch (requirement.type) {
    case "COMBAT_LEVEL":
      return `Combat level ${requirement.value}`;
    case "QUEST":
    case "GLOBAL_QUEST":
      // The API leaves a stray in-game symbol in some names ("The Lost֎").
      return `Quest: ${requirement.value.replace("֎", "")}`;
  }
}
