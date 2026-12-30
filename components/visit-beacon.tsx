"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arrivalSource, cleanSource, countablePath } from "@/features/traffic/visits";

/**
 * Where this visit came from. Kept in memory only, for as long as the tab stays on the site:
 * nothing is written to the device (no cookie, no storage).
 *
 * A full page reload, such as a language switch, starts this script again and would lose it. The
 * label is therefore also kept as the tab's own name, which the browser holds in memory for that
 * tab alone and forgets when the tab closes. It is a campaign or site name, never about the person.
 */
const TAB_PREFIX = "nevio-src:";

function sourceKeptByTab(): string | null {
  try {
    return window.name.startsWith(TAB_PREFIX) ? cleanSource(window.name.slice(TAB_PREFIX.length)) : null;
  } catch {
    return null;
  }
}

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
      // Coming from one of our own pages after a reload: keep the source the visit arrived with.
      const kept = arrival.landing ? null : sourceKeptByTab();
      visitSource = kept ?? arrival.source;
      landing = arrival.landing;
      if (arrival.landing) {
        try {
          window.name = `${TAB_PREFIX}${arrival.source}`;
        } catch {
          // Without it the source is simply lost at the next reload.
        }
      }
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
