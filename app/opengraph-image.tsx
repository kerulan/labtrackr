import { ImageResponse } from "next/og";
import { CARD_IMAGE } from "@/lib/preview";

export const alt = CARD_IMAGE.alt;
export const size = { width: CARD_IMAGE.width, height: CARD_IMAGE.height };
export const contentType = "image/png";

const ACCENT = "#c2410c";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "#ffffff",
          color: "#09090b",
        }}
      >
        <div style={{ width: 120, height: 16, background: ACCENT, marginBottom: 48 }} />
        <div style={{ fontSize: 176, fontWeight: 700, letterSpacing: -6, lineHeight: 1 }}>labtrackr</div>
        <div style={{ fontSize: 48, color: "#3f3f46", marginTop: 40, lineHeight: 1.25, maxWidth: 960 }}>
          Science internships &amp; research placements for UK biology undergrads
        </div>
      </div>
    ),
    size,
  );
}
