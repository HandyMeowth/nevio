"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arrivalSource, countablePath } from "@/features/traffic/visits";

/**
 * Where this visit came from. Kept in memory only, for as long as the tab stays on the site:
 * nothing is written to the browser (no cookie, no storage).
 */
let visitSource: string | null = null;
/** The last page counted, so one page shown is one count. */
let lastCounted: string | null = null;

/** The source of the current visit, for the sign-up form. Null before the first page is counted. */
export function currentVisitSource(): string | null {
  return visitSource;
}

/** Tells the server which public page was opened. No identifier travels with it. */
export function VisitBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathname === lastCounted || !countablePath(pathname) || navigator.webdriver) {
      return;
    }
    lastCounted = pathname;
    let landing = false;
    if (visitSource === null) {
      const arrival = arrivalSource({
        utmSource: new URLSearchParams(window.location.search).get("utm_source"),
        referrer: document.referrer,
        host: window.location.hostname,
      });
      visitSource = arrival.source;
      landing = arrival.landing;
    }
    const body = JSON.stringify({ path: pathname, source: visitSource, landing });
    try {
      void fetch("/api/visit", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => undefined);
    } catch {
      // A count that cannot be sent is dropped.
    }
  }, [pathname]);
  return null;
}
