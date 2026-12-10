import { cookies } from "next/headers";
import { VIA_COOKIE, cleanVia } from "@/lib/referral";

/** The ambassador slug kept by this browser, if any. */
export async function readVia(): Promise<string | null> {
  try {
    return cleanVia((await cookies()).get(VIA_COOKIE)?.value);
  } catch {
    // Outside a request (a job, a script): no browser, so no ambassador.
    return null;
  }
}
