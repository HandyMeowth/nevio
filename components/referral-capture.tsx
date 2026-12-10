"use client";

import { useEffect } from "react";
import { VIA_COOKIE, VIA_MAX_AGE_SECONDS, cleanVia } from "@/lib/referral";

/**
 * Keeps an ambassador's ?via= for 90 days. Set in the browser so cached marketing pages stay
 * cookie-free on the server. The last ambassador clicked wins.
 */
export function ReferralCapture() {
  useEffect(() => {
    const via = cleanVia(new URLSearchParams(window.location.search).get("via"));
    if (!via) return;
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${VIA_COOKIE}=${via}; max-age=${VIA_MAX_AGE_SECONDS}; path=/; samesite=lax${secure}`;
  }, []);
  return null;
}
