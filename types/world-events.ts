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
  difficulty: "EASY" | "MEDIUM" | "HARD";
  level: number;
  length: "SHORT" | "MEDIUM" | "LONG";
  /** Reward names keyed by level, e.g. { "1": [...], "13": [...] } */
  rewardPerLevel: Record<string, string[]>;
  requirements: WorldEventRequirement[];
  /** An event can have several possible locations. */
  location: WorldEventLocation[];
  /** ISO start time, or null when no start is currently scheduled. */
  schedule: string | null;
}

export type ScheduledWorldEvent = WorldEvent & { schedule: string };

/** Response of our own /api/world-events route. */
export interface WorldEventsResponse {
  events: ScheduledWorldEvent[];
  /** When newer data should be available, in epoch milliseconds. */
  expiresAt: number;
}
