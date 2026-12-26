import { NightScene } from "@/components/night-scene";
import { WorldEventsList } from "@/components/world-events-list";

export default function Home() {
  return (
    <main>
      <header className="relative h-60 overflow-hidden sm:h-80">
        <NightScene />
        <div className="relative mx-auto max-w-6xl px-4 pt-7 sm:pt-12">
          <h1 className="max-w-60 font-heading text-4xl leading-none font-semibold sm:max-w-sm sm:text-6xl">
            Upcoming world events
          </h1>
        </div>
      </header>
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-2 pb-12">
        <WorldEventsList />
      </div>
    </main>
  );
}
