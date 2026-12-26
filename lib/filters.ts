import type { ScheduledWorldEvent } from "@/types/world-events";

export interface EventFilters {
  search: string;
  /** Text from the number inputs. Empty means no limit. */
  minLevel: string;
  maxLevel: string;
  /** Empty means any. */
  difficulties: string[];
  lengths: string[];
}

export const NO_FILTERS: EventFilters = {
  search: "",
  minLevel: "",
  maxLevel: "",
  difficulties: [],
  lengths: [],
};

/** How many of the four filters are in use. */
export function countActiveFilters(filters: EventFilters): number {
  return [
    filters.search.trim() !== "",
    filters.minLevel !== "" || filters.maxLevel !== "",
    filters.difficulties.length > 0,
    filters.lengths.length > 0,
  ].filter(Boolean).length;
}

/** An event missing a value is only left out when that value is filtered on. */
export function matchesFilters(
  event: ScheduledWorldEvent,
  filters: EventFilters,
): boolean {
  const search = filters.search.trim().toLowerCase();
  return (
    event.name.toLowerCase().includes(search) &&
    matchesLevel(event.level, filters.minLevel, filters.maxLevel) &&
    matchesChoice(event.difficulty, filters.difficulties) &&
    matchesChoice(event.length, filters.lengths)
  );
}

function matchesLevel(level: number | null, min: string, max: string): boolean {
  if (min === "" && max === "") return true;
  if (level === null) return false;
  return (
    (min === "" || level >= Number(min)) && (max === "" || level <= Number(max))
  );
}

function matchesChoice(value: string | null, chosen: string[]): boolean {
  if (chosen.length === 0) return true;
  return value !== null && chosen.includes(value);
}
