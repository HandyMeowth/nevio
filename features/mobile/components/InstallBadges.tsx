"use client";

import { ArrowRight, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { appLandingText } from "@/lib/i18n/app-landing";
import type { UiLocale } from "@/lib/i18n/locale";

type InstallPrompt = Event & { prompt: () => Promise<void> };
type Device = "other" | "iphone-safari" | "iphone-other" | "android";

function readDevice(): Device {
  const agent = navigator.userAgent;
  const iphone = /iPhone|iPad|iPod/.test(agent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (iphone) {
    // Chrome, Firefox and Edge on iPhone name themselves; Safari does not.
    return /CriOS|FxiOS|EdgiOS|OPiOS/.test(agent) ? "iphone-other" : "iphone-safari";
  }
  return /Android/.test(agent) ? "android" : "other";
}

/**
 * The two install badges. The visitor's own phone opens first, with steps for where they already are,
 * and Android installs straight away when Chrome offers it.
 */
export function InstallBadges({ locale }: { locale: UiLocale }) {
  const t = appLandingText[locale];
  const [device, setDevice] = useState<Device>("other");
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDevice(readDevice()), 0);
    function onPrompt(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  const iphoneSteps = device === "iphone-safari" ? t.here.iphoneSafari : device === "iphone-other" ? t.here.iphoneOther : t.stores[0].steps;
  const androidSteps = device === "android" ? t.here.android : t.stores[1].steps;
  const badges = [
    { name: t.stores[0].name, steps: iphoneSteps, mine: device === "iphone-safari" || device === "iphone-other" },
    { name: t.stores[1].name, steps: androidSteps, mine: device === "android" },
  ];
  // The visitor's phone first.
  const ordered = badges[1].mine ? [badges[1], badges[0]] : badges;

  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {ordered.map((badge) =>
        badge.mine && prompt ? (
          <button
            key={badge.name}
            type="button"
            onClick={() => void prompt.prompt().finally(() => setPrompt(null))}
            className="flex w-full max-w-[16rem] items-center gap-3 rounded-xl border border-white/25 bg-black px-4 py-2.5 text-left hover:border-white/50"
          >
            <Smartphone aria-hidden="true" className="h-7 w-7 shrink-0 text-white" />
            <span className="leading-tight">
              <span className="block text-[11px] text-white/70">{t.installOn}</span>
              <span className="block text-lg font-semibold text-white">{badge.name}</span>
            </span>
            <ArrowRight aria-hidden="true" className="ml-auto h-4 w-4 text-white/60" />
          </button>
        ) : (
          <details key={`${badge.name}-${badge.mine}`} open={badge.mine} className="group w-full max-w-[16rem]">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl border border-white/25 bg-black px-4 py-2.5 hover:border-white/50 [&::-webkit-details-marker]:hidden">
              <Smartphone aria-hidden="true" className="h-7 w-7 shrink-0 text-white" />
              <span className="leading-tight">
                <span className="block text-[11px] text-white/70">{t.installOn}</span>
                <span className="block text-lg font-semibold text-white">{badge.name}</span>
              </span>
              <ArrowRight aria-hidden="true" className="ml-auto h-4 w-4 text-white/60 transition-transform group-open:rotate-90" />
            </summary>
            <p className="mt-2 text-sm leading-6 text-white/80">{badge.steps}</p>
          </details>
        ),
      )}
    </div>
  );
}
