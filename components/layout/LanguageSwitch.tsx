"use client";

import { usePathname } from "next/navigation";
import { uiLocales, type UiLocale } from "@/lib/i18n/locale";

const names: Record<UiLocale, { short: string; full: Record<UiLocale, string> }> = {
  es: { short: "ES", full: { es: "Leer en español", en: "Read in Spanish" } },
  en: { short: "EN", full: { es: "Leer en inglés", en: "Read in English" } },
};

/** Two links, one per language. The choice is kept for the next visits. */
export function LanguageSwitch({ locale, tone = "light" }: { locale: UiLocale; tone?: "light" | "dark" }) {
  const pathname = usePathname() || "/";
  const base = tone === "dark" ? "text-white/70 hover:text-white" : "text-muted hover:text-navy";
  const active = tone === "dark" ? "bg-white/15 text-white" : "bg-white text-navy";
  return (
    <div className="inline-flex items-center gap-1 rounded-pill border border-line/60 p-0.5 text-xs font-semibold">
      {uiLocales.map((value) => {
        const name = names[value];
        return value === locale ? (
          <span key={value} aria-current="true" className={`rounded-pill px-2 py-1 ${active}`}>
            {name.short}
          </span>
        ) : (
          <a
            key={value}
            href={`/idioma?a=${value}&next=${encodeURIComponent(pathname)}`}
            hrefLang={value}
            aria-label={name.full[locale]}
            className={`rounded-pill px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${base}`}
          >
            {name.short}
          </a>
        );
      })}
    </div>
  );
}
