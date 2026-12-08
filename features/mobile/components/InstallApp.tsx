"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { mobileText } from "@/lib/i18n/mobile";
import type { UiLocale } from "@/lib/i18n/locale";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Mode = "hidden" | "installed" | "prompt" | "ios";

function readMode(): Mode {
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) {
    return "installed";
  }
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "hidden";
}

/**
 * How to put NEVIO on the home screen. Android and desktop Chrome get a button when the browser
 * offers it, an iPhone gets the two taps in Safari, and an installed app says so (or nothing, compact).
 */
export function InstallApp({ locale, compact = false }: { locale: UiLocale; compact?: boolean }) {
  const t = mobileText[locale].install;
  const [mode, setMode] = useState<Mode>("hidden");
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    const initial = readMode();
    const timer = window.setTimeout(() => setMode((current) => (current === "prompt" ? current : initial)), 0);
    function onPrompt(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
      setMode("prompt");
    }
    function onInstalled() {
      setPrompt(null);
      setMode("installed");
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden" || (compact && mode === "installed")) {
    return null;
  }
  if (mode === "installed") {
    return <p className="text-sm text-sage-ink">{t.installed}</p>;
  }
  return (
    <div className="space-y-2 rounded-card border border-line bg-surface p-4">
      <p className="font-semibold text-navy">{t.title}</p>
      <p className="text-sm leading-6 text-muted">{t.body}</p>
      {mode === "prompt" && prompt ? (
        <button
          type="button"
          onClick={async () => {
            await prompt.prompt();
            const choice = await prompt.userChoice;
            setPrompt(null);
            setMode(choice.outcome === "accepted" ? "installed" : "hidden");
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill px-5 text-sm font-semibold bg-[#16a34a]! text-white! hover:bg-[#15803d]!"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          {t.button}
        </button>
      ) : (
        <p className="text-sm leading-6 text-ink">{t.iosSteps}</p>
      )}
    </div>
  );
}
