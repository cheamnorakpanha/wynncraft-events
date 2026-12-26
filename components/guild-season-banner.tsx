"use client";

import { useEffect, useState } from "react";
import { formatLongCountdown } from "@/lib/format";
import type {
  ActiveGuildSeason,
  GuildSeasonResponse,
} from "@/types/guild-seasons";

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

/** Shows the active guild season. Renders nothing without one, or on failure. */
export function GuildSeasonBanner() {
  const [season, setSeason] = useState<ActiveGuildSeason | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/guild-season", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data: GuildSeasonResponse = await response.json();
        setNow(Date.now());
        setSeason(data.season);
      } catch {
        // Keep what's shown. The banner is extra, so it has no error message.
      }
    }

    load();
    const refreshTimer = setInterval(load, REFRESH_INTERVAL_MS);
    const clockTimer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(refreshTimer);
      clearInterval(clockTimer);
    };
  }, []);

  if (!season) return null;

  const remaining =
    season.endDate === null ? null : Date.parse(season.endDate) - now;
  if (remaining !== null && remaining <= 0) return null;

  return (
    <section
      aria-label="Guild season"
      className="notice mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4"
    >
      <BannerIcon />
      <h2 className="font-heading text-2xl leading-tight font-semibold">
        Guild season {season.name}
      </h2>
      <p className="text-muted sm:ml-auto">
        {season.endDate === null || remaining === null ? (
          "No end date announced"
        ) : (
          <>
            Ends in{" "}
            <time
              dateTime={season.endDate}
              className="text-xl font-extrabold text-foreground lining-nums tabular-nums"
            >
              {formatLongCountdown(remaining)}
            </time>
          </>
        )}
      </p>
    </section>
  );
}

function BannerIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 12"
      shapeRendering="crispEdges"
      className="h-7 w-6"
    >
      <path fill="var(--foreground)" d="M0 0h10v1h-10z" />
      <path
        fill="var(--art-front)"
        d="M1 1h8v10h-2v-1h-1v-1h-2v1h-1v1h-2z"
      />
      <path fill="var(--foreground)" d="M4 3h2v1h1v2h-1v1h-2v-1h-1v-2h1z" />
    </svg>
  );
}
