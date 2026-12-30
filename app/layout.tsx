import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { brandPalette } from "@/lib/brand/tokens";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import { ReferralCapture } from "@/components/referral-capture";
import { VisitBeacon } from "@/components/visit-beacon";

// D28: one typeface, Inter, as on stackedge.ai. Headings are tight, not heavy.
const brandFont = Inter({
  subsets: ["latin"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NEVIO",
    template: "%s · NEVIO",
  },
  description:
    "NEVIO is a financial, tax and administrative copilot for self-employed people in Spain. Its tax figures are estimates. It files nothing and connects to no bank.",
  // Every page is kept out of search engines unless it says otherwise: the landing, the calculators and the prices page do (D14).
  robots: {
    index: false,
    follow: false,
  },
  applicationName: "NEVIO",
  appleWebApp: { title: "NEVIO", statusBarStyle: "default" },
  // Trustpilot domain check for NEVIO's review page (7 December 2026).
  other: { "trustpilot-one-time-domain-verification-id": "e16bbc6a-c053-4dc9-bb8d-1391ab6d5340" },
  manifest: "/brand/favicon/site.webmanifest",
  icons: {
    icon: [
      { url: "/brand/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/brand/favicon/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: brandPalette.brandAction,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${brandFont.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ReferralCapture />
        <Suspense fallback={null}>
          <VisitBeacon />
        </Suspense>
        <a
          id="skip-link"
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
