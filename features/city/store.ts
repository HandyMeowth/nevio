import "server-only";

import { isCityIssueDay } from "@/features/city/issue";
import { isNewsletterCity, type NewsletterCity } from "@/features/news/token";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type CityIssueRow = {
  city: NewsletterCity;
  issueDay: string;
  approvedAt: string | null;
  sentAt: string | null;
  broadcastId: string | null;
};

function toRow(row: { city: unknown; issue_day: unknown; approved_at: unknown; sent_at: unknown; broadcast_id: unknown }): CityIssueRow | null {
  if (typeof row.city !== "string" || !isNewsletterCity(row.city) || typeof row.issue_day !== "string" || !isCityIssueDay(row.issue_day)) {
    return null;
  }
  return {
    city: row.city,
    issueDay: row.issue_day,
    approvedAt: typeof row.approved_at === "string" ? row.approved_at : null,
    sentAt: typeof row.sent_at === "string" ? row.sent_at : null,
    broadcastId: typeof row.broadcast_id === "string" ? row.broadcast_id : null,
  };
}

const columns = "city, issue_day, approved_at, sent_at, broadcast_id";

export async function readCityIssueRow(city: NewsletterCity, issueDay: string): Promise<CityIssueRow | null> {
  if (!isCityIssueDay(issueDay)) {
    return null;
  }
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_city_issues").select(columns).eq("city", city).eq("issue_day", issueDay).maybeSingle();
    return result.error || !result.data ? null : toRow(result.data);
  } catch {
    return null;
  }
}

/** Sent issues of one city, newest first. Empty when the table is missing. */
export async function listSentCityIssues(city: NewsletterCity, limit = 52): Promise<CityIssueRow[]> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin
      .from("newsletter_city_issues")
      .select(columns)
      .eq("city", city)
      .not("sent_at", "is", null)
      .order("issue_day", { ascending: false })
      .limit(limit);
    if (result.error || !result.data) {
      return [];
    }
    return result.data.map(toRow).filter((row): row is CityIssueRow => row !== null && row.sentAt !== null);
  } catch {
    return [];
  }
}

export async function listSentCityIssueRows(limit = 200): Promise<CityIssueRow[]> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_city_issues").select(columns).not("sent_at", "is", null).order("issue_day", { ascending: false }).limit(limit);
    if (result.error || !result.data) {
      return [];
    }
    return result.data.map(toRow).filter((row): row is CityIssueRow => row !== null && row.sentAt !== null);
  } catch {
    return [];
  }
}

/** Marks the issue approved. Creates the row when it is not there yet. */
export async function approveCityIssue(city: NewsletterCity, issueDay: string): Promise<boolean> {
  if (!isCityIssueDay(issueDay)) {
    return false;
  }
  try {
    const admin = createSupabaseAdminClient();
    const existing = await readCityIssueRow(city, issueDay);
    if (existing?.approvedAt) {
      return true;
    }
    const approvedAt = new Date().toISOString();
    if (existing) {
      const updated = await admin.from("newsletter_city_issues").update({ approved_at: approvedAt }).eq("city", city).eq("issue_day", issueDay);
      return !updated.error;
    }
    const inserted = await admin.from("newsletter_city_issues").insert({ city, issue_day: issueDay, approved_at: approvedAt });
    return !inserted.error;
  } catch {
    return false;
  }
}

/** Records a successful broadcast. Does nothing when the issue was already sent. */
export async function markCityIssueSent(city: NewsletterCity, issueDay: string, broadcastId: string): Promise<boolean> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin
      .from("newsletter_city_issues")
      .update({ sent_at: new Date().toISOString(), broadcast_id: broadcastId })
      .eq("city", city)
      .eq("issue_day", issueDay)
      .is("sent_at", null);
    return !result.error;
  } catch {
    return false;
  }
}
