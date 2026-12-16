import "server-only";

import type { NewsletterConfirmation } from "@/features/news/token";
import { isCommunityId, type CommunityId } from "@/features/taxes/communities";
import type { UiLocale } from "@/lib/i18n/locale";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type NewsletterSubscriberProfile = { locale: UiLocale; region: CommunityId | null };

/** The row already stored for this address, so a new confirmation can leave the previous segment. */
export async function previousNewsletterSubscriber(email: string): Promise<"missing" | "error" | NewsletterSubscriberProfile> {
  try {
    const admin = createSupabaseAdminClient();
    const result = await admin.from("newsletter_subscribers").select("locale, region").eq("email", email).maybeSingle();
    if (result.error) {
      return "error";
    }
    if (!result.data) {
      return "missing";
    }
    const locale = result.data.locale === "en" || result.data.locale === "es" ? result.data.locale : null;
    if (!locale) {
      return "error";
    }
    const region = typeof result.data.region === "string" && isCommunityId(result.data.region) ? result.data.region : null;
    return { locale, region };
  } catch {
    return "error";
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
