import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Crawlers may fetch pages, styles and scripts, or they could not render the public pages.
// What keeps a page out of search results is its own noindex tag, which every page has
// except the landing and the calculators (lib/site.ts). Server routes are closed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/compartido/"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
