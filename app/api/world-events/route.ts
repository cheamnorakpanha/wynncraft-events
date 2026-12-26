import { connection } from "next/server";
import { getScheduledWorldEvents } from "@/lib/world-events";

export async function GET() {
  // Run per request, so the build never depends on the Wynncraft API.
  await connection();

  try {
    return Response.json(await getScheduledWorldEvents());
  } catch (error) {
    console.error("Failed to load world events:", error);
    return Response.json(
      { error: "Could not load world events" },
      { status: 502 },
    );
  }
}
