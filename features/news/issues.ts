import "server-only";

import { z } from "zod";
import type { DigestNews } from "@/features/news/digest";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/** A Tuesday issue that went out: its day and the headlines it carried. */
export type NewsletterIssue = { issueDay: string; news: DigestNews[] };

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const newsSchema = z.array(z.object({ title: z.string().min(1), url: z.string().url(), source: z.string().min(1) }));

export function isIssueDay(value: string): boolean {
  return dayPattern.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function toIssue(row: { issue_day: unknown; news: unknown }): NewsletterIssue | null {
  if (typeof row.issue_day !== "string" || !isIssueDay(row.issue_day)) {
    return null;
  }
  const news = newsSchema.safeParse(row.news);
  return { issueDay: row.issue_day, news: news.success ? news.data.slice(0, 5) : [] };
}

/** The latest issues, newest first. Empty when the table is missing or unreachable: the pages then show no archive. */
export async function listNewsletterIssues(limit = 12): Promise<NewsletterIssue[]> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_issues").select("issue_day, news").order("issue_day", { ascending: false }).limit(limit);
    if (result.error || !result.data) {
      return [];
    }
    return result.data.map(toIssue).filter((issue): issue is NewsletterIssue => issue !== null);
  } catch {
    return [];
  }
}

export async function readNewsletterIssue(issueDay: string): Promise<NewsletterIssue | null> {
  if (!isIssueDay(issueDay)) {
    return null;
  }
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_issues").select("issue_day, news").eq("issue_day", issueDay).maybeSingle();
    return result.error || !result.data ? null : toIssue(result.data);
  } catch {
    return null;
  }
}

/** Keeps the issue that just went out. A failure never stops the send: the archive only misses that week. */
export async function saveNewsletterIssue(issueDay: string, news: readonly DigestNews[]): Promise<boolean> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_issues").upsert({ issue_day: issueDay, news: news.slice(0, 5), sent_at: new Date().toISOString() }, { onConflict: "issue_day" });
    return !result.error;
  } catch {
    return false;
  }
}
