"use client";

import { useEffect } from "react";

/** Registers the service worker once the app is open, so the installed app can receive shared files and reminders. */
export function AppServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    }
  }, []);
  return null;
}
