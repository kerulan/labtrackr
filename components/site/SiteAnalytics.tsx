"use client";

import { Analytics } from "@vercel/analytics/next";

/** Page views are sent without the URL fragment, so a tracker link (#t=...) never reaches analytics. */
export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split("#")[0] })} />;
}
