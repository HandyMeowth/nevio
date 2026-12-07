"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const text = {
  es: { install: "Instalar la app", ios: "En el iPhone: pulsa Compartir y luego «Añadir a pantalla de inicio».", close: "Cerrar" },
  en: { install: "Install the app", ios: "On iPhone: tap Share, then “Add to Home Screen”.", close: "Close" },
} as const;

/**
 * Offers to install NEVIO on the device. Chrome and Edge give a prompt; Safari on iPhone does not,
 * so it gets one line of instructions. Nothing shows once NEVIO runs as an installed app.
 */
export function InstallApp({ locale = "es" }: { locale?: "es" | "en" }) {
  const t = text[locale];
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    // iPhone and iPad Safari never fire the prompt.
    const timer = window.setTimeout(() => setIos(/iphone|ipad|ipod/i.test(navigator.userAgent)), 0);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.clearTimeout(timer);
    };
  }, []);

  if (!prompt && !ios) return null;

  return (
    <div className="mt-4 md:mt-auto md:pt-6">
      <button
        type="button"
        onClick={async () => {
          if (prompt) {
            await prompt.prompt();
            await prompt.userChoice;
            setPrompt(null);
          } else {
            setHelp((open) => !open);
          }
        }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-control bg-[#16a34a] px-3 py-2 text-sm font-semibold text-white hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Download aria-hidden="true" className="h-4 w-4" />
        {t.install}
      </button>
      {help ? (
        <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-white/80">
          <span className="flex-1">{t.ios}</span>
          <button type="button" aria-label={t.close} onClick={() => setHelp(false)}>
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </p>
      ) : null}
    </div>
  );
}
