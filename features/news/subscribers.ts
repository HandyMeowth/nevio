import "server-only";

import type { NewsletterCity, NewsletterConfirmation } from "@/features/news/token";
import { isCommunityId, type CommunityId } from "@/features/taxes/communities";
import type { UiLocale } from "@/lib/i18n/locale";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type NewsletterSubscriberRow = { email: string; locale: UiLocale; region: CommunityId | null };

/** Every confirmed address, so a send can set each contact's regional properties. */
export async function listNewsletterSubscribers(): Promise<{ ok: true; rows: NewsletterSubscriberRow[] } | { ok: false }> {
  try {
    const admin = createSupabaseAdminClient();
    const rows: NewsletterSubscriberRow[] = [];
    for (let start = 0; ; start += 1000) {
      const page = await admin.from("newsletter_subscribers").select("email, locale, region").order("email", { ascending: true }).range(start, start + 999);
      if (page.error || !page.data) {
        return { ok: false };
      }
      for (const row of page.data) {
        const locale = row.locale === "en" || row.locale === "es" ? row.locale : null;
        if (!locale || typeof row.email !== "string") {
          return { ok: false };
        }
        if (row.region != null && (typeof row.region !== "string" || !isCommunityId(row.region))) {
          return { ok: false };
        }
        rows.push({ email: row.email, locale, region: row.region ?? null });
      }
      if (page.data.length < 1000) {
        break;
      }
    }
    return { ok: true, rows };
  } catch {
    return { ok: false };
  }
}

/** Writes the confirmed address. A second confirmation of the same address updates the answers. */
export async function saveNewsletterSubscriber(confirmed: NewsletterConfirmation): Promise<boolean> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_subscribers").upsert(
      {
        email: confirmed.email,
        locale: confirmed.locale,
        region: confirmed.region,
        start_year: confirmed.startYear,
        source: confirmed.source,
        confirmed_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
    return !result.error;
  } catch {
    return false;
  }
}

/** Writes a confirmed city address. A second confirmation of the same address and city updates the source. */
export async function saveCitySubscriber(email: string, city: NewsletterCity, source: string): Promise<boolean> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_city_subscribers").upsert(
      {
        email: email.trim().toLowerCase(),
        city,
        source,
        confirmed_at: new Date().toISOString(),
      },
      { onConflict: "email,city" },
    );
    return !result.error;
  } catch {
    return false;
  }
}
