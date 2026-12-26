import { connection } from "next/server";
import { getScheduledWorldEvents } from "@/lib/world-events";

export async function GET() {
  // Run per request, so the build never depends on the Wynncraft API.
  await connection();

  try {
    const data = await getScheduledWorldEvents();
    // Lets Netlify's CDN share one response between all visitors until the data
    // expires. The in-memory cache alone isn't shared between its servers.
    const secondsLeft = Math.floor((data.expiresAt - Date.now()) / 1000);
    return Response.json(data, {
      headers: {
        "Cache-Control": `public, max-age=0, s-maxage=${Math.max(1, secondsLeft)}`,
      },
    });
  } catch (error) {
    console.error("Failed to load world events:", error);
    return Response.json(
      { error: "Could not load world events" },
      { status: 502 },
    );
  }
}
