import { WorldEventsList } from "@/components/world-events-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Upcoming world events</h1>
      <WorldEventsList />
    </main>
  );
}
