import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Footer, Header, SiteAnalytics } from "@/components/site";
import { pagePreview } from "@/lib/preview";
import { SITE } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Science internships, bursaries and research placements for UK biology undergraduates, with open and close dates checked against each listing's source page.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.name,
  ...pagePreview({ title: SITE.name, description: DESCRIPTION, path: "/" }),
  // Google Search Console ownership check (public value, not a secret).
  verification: { google: "-tWQklAArmYBuvhI1og4h3LbNeMDAhO5Dij0FVR8JNM" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        {children}
        <Footer />
        <SiteAnalytics />
      </body>
    </html>
  );
}
