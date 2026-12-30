import "server-only";

import type { SiteEventKind } from "@/features/traffic/visits";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/** Writes one count. Never throws: a count that fails must not break a page or a sign-up. */
export async function recordSiteEvent(event: { kind: SiteEventKind; path: string; source: string; landing: boolean }): Promise<boolean> {
  try {
    const { error } = await createSupabaseAdminClient().from("site_events").insert(event);
    return !error;
  } catch {
    return false;
  }
}
