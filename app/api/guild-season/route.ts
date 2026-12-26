import { connection } from "next/server";
import { getActiveGuildSeason } from "@/lib/guild-seasons";

export async function GET() {
  // Run per request, so the build never depends on the Wynncraft API.
  await connection();

  try {
    const data = await getActiveGuildSeason();
    // Lets Vercel's CDN share one response until our cached copy expires.
    const secondsLeft = Math.floor((data.expiresAt - Date.now()) / 1000);
    return Response.json(data, {
      headers: {
        "Cache-Control": `public, max-age=0, s-maxage=${Math.max(1, secondsLeft)}`,
      },
    });
  } catch (error) {
    console.error("Failed to load the guild season:", error);
    return Response.json(
      { error: "Could not load the guild season" },
      { status: 502 },
    );
  }
}
