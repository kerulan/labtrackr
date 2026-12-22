import { connection } from "next/server";
import { buildFeed, parseFeedFilters } from "@/lib/calendar";
import { loadListings } from "@/lib/data";
import { todayInLondon } from "@/lib/status";

/** The calendar people subscribe to. Calendar apps fetch it again and again, so the CDN keeps each version for an hour. */
export async function GET(request: Request) {
  await connection();
  const filters = parseFeedFilters(new URL(request.url).searchParams);
  if (filters === null) return new Response("Unknown filter. Copy a fresh calendar link from the board.", { status: 400 });
  const { listings } = await loadListings();
  const now = new Date();
  return new Response(buildFeed({ listings, filters, today: todayInLondon(now), stamp: now }), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
