import { GuildSeasonBanner } from "@/components/guild-season-banner";
import { NightScene } from "@/components/night-scene";
import { WorldEventsList } from "@/components/world-events-list";

export default function Home() {
  return (
    <main>
      <header className="relative h-64 overflow-hidden sm:h-96">
        <NightScene />
        <div className="relative mx-auto max-w-6xl px-4 pt-6 sm:pt-12">
          <h1 className="title-block font-heading leading-none font-bold">
            <span className="block text-3xl sm:text-5xl">Upcoming </span>
            <span className="block text-5xl sm:text-7xl lg:text-8xl">
              world events
            </span>
          </h1>
          <TitleOrnament />
        </div>
      </header>
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-2 pb-12">
        <GuildSeasonBanner />
        <WorldEventsList />
      </div>
    </main>
  );
}

/** A blocky rule with a gem, under the title. */
function TitleOrnament() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 10"
      shapeRendering="crispEdges"
      className="mt-4 h-4 w-48 sm:mt-6 sm:h-5 sm:w-60"
    >
      <path
        fill="var(--foreground)"
        d="M0 4h48v2h-48zM72 4h48v2h-48zM4 2h2v6h-2zM114 2h2v6h-2zM42 2h2v6h-2zM76 2h2v6h-2z"
      />
      <path
        fill="var(--accent)"
        d="M58 0h4v2h2v2h2v2h-2v2h-2v2h-4v-2h-2v-2h-2v-2h2v-2h2z"
      />
    </svg>
  );
}
