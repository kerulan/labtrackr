import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { loadListings } from "@/lib/data";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const { listings } = await loadListings();
  const listingPages = listings.map(({ id }) => ({
    url: `${SITE.url}/listing/${encodeURIComponent(id)}`,
  }));
  return [{ url: `${SITE.url}/` }, { url: `${SITE.url}/labs` }, { url: `${SITE.url}/new` }, ...listingPages];
}
