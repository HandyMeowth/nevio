import "server-only";

import type { NewsletterConfirmation } from "@/features/news/token";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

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
