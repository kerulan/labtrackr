import { describe, expect, it } from "vitest";
import { CARD_IMAGE, pagePreview } from "./page-preview";

const IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: CARD_IMAGE.alt };
const input = { title: "Labs · labtrackr", description: "Imperial PIs.", path: "/labs" };

describe("pagePreview", () => {
  it("fills the Open Graph card with the site's name, locale and the page's own text and path", () => {
    expect(pagePreview(input).openGraph).toEqual({
      type: "website",
      siteName: "labtrackr",
      locale: "en_GB",
      title: "Labs · labtrackr",
      description: "Imperial PIs.",
      url: "/labs",
      images: [IMAGE],
    });
  });

  it("asks for the large-image card on Twitter-style previews, with the same text", () => {
    expect(pagePreview(input).twitter).toEqual({
      card: "summary_large_image",
      title: "Labs · labtrackr",
      description: "Imperial PIs.",
      images: [IMAGE],
    });
  });

  it("points both cards at the site's shared card image, because a page that sets its own openGraph or twitter loses the inherited image", () => {
    expect(pagePreview(input).openGraph?.images).toEqual([IMAGE]);
    expect(pagePreview(input).twitter?.images).toEqual([IMAGE]);
  });

  it("returns the plain description for the page's meta description tag", () => {
    expect(pagePreview(input).description).toBe("Imperial PIs.");
  });
});
