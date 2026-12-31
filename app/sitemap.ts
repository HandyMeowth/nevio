import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listSentCityIssueRows } from "@/features/city/store";
import { listNewsletterIssues } from "@/features/news/issues";
import { indexedPaths, siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [...indexedPaths, "/fr", "/newsletter/barcelona", "/newsletter/madrid"].map((path) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));
  // Every issue that went out is a page of its own. Read at request time, so a new issue needs no deploy.
  await connection();
  const issues = await listNewsletterIssues(200);
  const cityIssues = await listSentCityIssueRows(200);
  return [
    ...pages,
    ...issues.map((issue) => ({ url: `${siteUrl}/newsletter/${issue.issueDay}`, lastModified: issue.issueDay, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...cityIssues.map((issue) => ({
      url: `${siteUrl}/newsletter/${issue.city}/${issue.issueDay}`,
      lastModified: issue.issueDay,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
