import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const CARD_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "labtrackr: science internships and research placements for UK biology undergrads",
} as const;

type PagePreviewInput = {
  readonly title: string;
  readonly description: string;
  readonly path: string;
};

type PagePreview = Required<Pick<Metadata, "description" | "openGraph" | "twitter">>;

export const pagePreview = ({ title, description, path }: PagePreviewInput): PagePreview => ({
  description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_GB",
    title,
    description,
    url: path,
    images: [CARD_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [CARD_IMAGE] },
});
