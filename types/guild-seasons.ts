// Based on a real response from https://api.wynncraft.com/v3/guild/seasons
// Only the fields we use. The docs call the start "initDate", but the API
// returns "startDate".

export interface GuildSeasonDefinition {
  startDate: string;
  /** The docs say this can be null. */
  endDate: string | null;
}

/** The API's response: seasons keyed by name, e.g. "34". */
export type GuildSeasonsByName = Record<string, GuildSeasonDefinition>;

export interface ActiveGuildSeason {
  name: string;
  /** ISO end time, or null when no end is announced. */
  endDate: string | null;
}

/** Response of our own /api/guild-season route. */
export interface GuildSeasonResponse {
  /** Null when no season is active. */
  season: ActiveGuildSeason | null;
  /** When newer data should be available, in epoch milliseconds. */
  expiresAt: number;
}
