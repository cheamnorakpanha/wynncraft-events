import { NightScene } from "@/components/night-scene";
import { WorldEventsList } from "@/components/world-events-list";

export default function Home() {
  return (
    <main>
      <header className="relative h-68 overflow-hidden sm:h-[max(22.5rem,19vw)]">
        <NightScene />
        <div className="relative mx-auto max-w-7xl px-4 pt-6 sm:pt-10">
          <h1 className="title-block font-heading leading-none font-bold">
            <span className="flex items-center gap-3 text-3xl sm:gap-5 sm:text-5xl">
              Upcoming <TitleOrnament />
            </span>
            <span className="block text-5xl sm:text-7xl lg:text-8xl">
              world events
            </span>
          </h1>
          <p className="mt-4 max-w-52 leading-snug sm:mt-6 sm:max-w-none sm:text-xl">
            Live countdowns to what&apos;s starting next in Wynncraft
          </p>
        </div>
      </header>
      <div className="relative mx-auto w-full max-w-7xl px-4 pt-2 pb-12">
        <WorldEventsList />
      </div>
    </main>
  );
}

/** A blocky rule with a gem, beside the title's first word. */
function TitleOrnament() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 10"
      shapeRendering="crispEdges"
      className="h-2.5 w-28 sm:h-3.5 sm:w-36 lg:h-5 lg:w-60"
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
