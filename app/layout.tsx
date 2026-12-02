import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { brandPalette } from "@/lib/brand/tokens";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "NEVIO",
    template: "%s · NEVIO",
  },
  description:
    "NEVIO is a financial, tax and administrative copilot for self-employed people in Spain. Its tax figures are estimates. It files nothing and connects to no bank.",
  robots: {
    index: false,
    follow: false,
  },
  applicationName: "NEVIO",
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
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <a
          id="skip-link"
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
