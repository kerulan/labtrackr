import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ApplicationCard, Facts, ListingHeader, MoreFromOrganisation, Provenance, StatusCard } from "@/components/listing";
import { moreFromOrganisation } from "@/lib/board";
import { loadListings } from "@/lib/data";
import type { Listing } from "@/lib/data";
import { listingDescription, pagePreview } from "@/lib/preview";
import { getStatus, todayInLondon } from "@/lib/status";

const cardShell = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

const findListing = async (id: string) => {
  const { listings } = await loadListings();
  return { listings, listing: listings.find((candidate) => candidate.id === id) };
};

export async function generateStaticParams() {
  const { listings } = await loadListings();
  return listings.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/listing/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { listing } = await findListing(id);
  if (!listing) return { title: "Listing not found · LabTrackr" };
  const title = `${listing.title} · LabTrackr`;
  return {
    title,
    ...pagePreview({ title, description: listingDescription(listing), path: `/listing/${listing.id}` }),
  };
}

async function LiveStatusCard({ listing }: { readonly listing: Listing }) {
  await connection();
  const today = todayInLondon(new Date());
  return <StatusCard listing={listing} status={getStatus(listing, today)} today={today} />;
}

export default async function ListingPage({ params }: PageProps<"/listing/[id]">) {
  const { id } = await params;
  const { listings, listing } = await findListing(id);
  if (!listing) notFound();
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
      <ListingHeader listing={listing} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-start">
          <Suspense
            fallback={
              <section aria-label="Status" className={cardShell}>
                <p className="text-zinc-600 dark:text-zinc-400">Checking today&apos;s dates…</p>
              </section>
            }
          >
            <LiveStatusCard listing={listing} />
          </Suspense>
        </div>
        <div className="space-y-6 lg:col-start-1 lg:row-start-1">
          <ApplicationCard id={listing.id} title={listing.title} type={listing.type} />
          <Facts listing={listing} />
          <MoreFromOrganisation organisation={listing.organisation} others={moreFromOrganisation(listings, listing)} />
        </div>
      </div>
      <div className="mt-8">
        <Provenance listing={listing} />
      </div>
    </main>
  );
}
