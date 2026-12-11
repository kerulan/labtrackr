import { connection } from "next/server";
import { buildCalendar } from "@/lib/calendar";
import { loadListings } from "@/lib/data";
import { todayInLondon } from "@/lib/status";

const safeFilename = (id: string): string => id.replace(/[^A-Za-z0-9._-]/g, "_");

export async function GET(_request: Request, { params }: RouteContext<"/listing/[id]/ics">) {
  await connection();
  const { id } = await params;
  const { listings } = await loadListings();
  const listing = listings.find((candidate) => candidate.id === id);
  const now = new Date();
  const calendar = listing ? buildCalendar({ listing, today: todayInLondon(now), stamp: now }) : null;
  if (!listing || calendar === null) return new Response("Not found", { status: 404 });
  return new Response(calendar, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeFilename(listing.id)}.ics"`,
    },
  });
}
