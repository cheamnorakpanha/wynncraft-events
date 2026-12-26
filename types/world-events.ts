// Based on a real response from https://api.wynncraft.com/v3/map/world-events

export interface Coordinates {
  x: number;
  y: number;
  z: number;
}

export interface WorldEventLocation {
  event: Coordinates;
  spawn: Coordinates;
  reward: Coordinates;
  radius: number;
  spawnRadius: number;
}

export type WorldEventRequirement =
  | { type: "COMBAT_LEVEL"; value: number }
  | { type: "QUEST" | "GLOBAL_QUEST"; value: string };

export interface WorldEvent {
  name: string;
  internalName: string;
  lore: string;
  /** "EASY", "MEDIUM" or "HARD" so far. Never null so far, but handled. */
  difficulty: string | null;
  level: number | null;
  /** "SHORT", "MEDIUM" or "LONG" so far. */
  length: string | null;
  /** Reward names keyed by level, e.g. { "1": [...], "13": [...] } */
  rewardPerLevel: Record<string, string[]>;
  requirements: WorldEventRequirement[];
  /** An event can have several possible locations. */
  location: WorldEventLocation[];
  /** ISO start time, or null when no start is currently scheduled. */
  schedule: string | null;
}

export type ScheduledWorldEvent = WorldEvent & { schedule: string };

/** The values found across all events, scheduled or not. */
export interface WorldEventFilterOptions {
  difficulties: string[];
  lengths: string[];
}

/** Response of our own /api/world-events route. */
export interface WorldEventsResponse {
  events: ScheduledWorldEvent[];
  filterOptions: WorldEventFilterOptions;
  /** When newer data should be available, in epoch milliseconds. */
  expiresAt: number;
}
