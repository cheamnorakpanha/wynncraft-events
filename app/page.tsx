import { WorldEventsList } from "@/components/world-events-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="mb-6 font-heading text-4xl leading-tight font-semibold sm:mb-8 sm:text-5xl">
        Upcoming world events
      </h1>
      <WorldEventsList />
    </main>
  );
}
