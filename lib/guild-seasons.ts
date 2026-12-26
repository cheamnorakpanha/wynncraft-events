import { cacheLife } from "next/cache";
import type {
  ActiveGuildSeason,
  GuildSeasonResponse,
  GuildSeasonsByName,
} from "@/types/guild-seasons";

const API_URL = "https://api.wynncraft.com/v3/guild/seasons";
const CACHE_SECONDS = 10 * 60;

/** The season running now, if any. Cached for 10 minutes. */
export async function getActiveGuildSeason(): Promise<GuildSeasonResponse> {
  "use cache";
  // `expire` is the hard limit, and has to be longer than `revalidate`.
  cacheLife({
    stale: 30,
    revalidate: CACHE_SECONDS - 1,
    expire: CACHE_SECONDS,
  });

  const response = await fetch(API_URL, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Wynncraft API responded with ${response.status}`);
  }

  const seasons: GuildSeasonsByName = await response.json();
  const now = Date.now();
  return {
    season: findActiveSeason(seasons, now),
    expiresAt: now + CACHE_SECONDS * 1000,
  };
}

/**
 * Only the latest season to start can be active. Checking just that one means
 * an old season with a null endDate never looks active.
 */
function findActiveSeason(
  seasons: GuildSeasonsByName,
  now: number,
): ActiveGuildSeason | null {
  const latest = Object.entries(seasons)
    .filter(([, season]) => Date.parse(season.startDate) <= now)
    .sort(([, a], [, b]) => Date.parse(b.startDate) - Date.parse(a.startDate))
    .at(0);
  if (!latest) return null;

  const [name, { endDate }] = latest;
  if (endDate !== null && Date.parse(endDate) <= now) return null;
  return { name, endDate };
}
