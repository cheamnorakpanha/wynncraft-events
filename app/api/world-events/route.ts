import { connection } from "next/server";
import { getScheduledWorldEvents } from "@/lib/world-events";
import type { WorldEventsResponse } from "@/types/world-events";

export async function GET() {
  // Run per request, so the build never depends on the Wynncraft API.
  await connection();

  try {
    const { events, expiresAt } = await getScheduledWorldEvents();
    // Sent as a duration so it doesn't depend on the visitor's clock.
    const body: WorldEventsResponse = {
      events,
      refreshInMs: Math.max(0, expiresAt - Date.now()),
    };
    return Response.json(body);
  } catch (error) {
    console.error("Failed to load world events:", error);
    return Response.json(
      { error: "Could not load world events" },
      { status: 502 },
    );
  }
}
