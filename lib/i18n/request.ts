import { headers } from "next/headers";
import type { UiLocale } from "@/lib/i18n/locale";

/**
 * NEVIO is for self-employed people in Spain: Spanish is the default, also for a visitor
 * or a search engine that states no language. English only when it is the first language asked for.
 */
export function localeFromAcceptLanguage(value: string | null | undefined): UiLocale {
  const first = (value ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  return first === "en" || first.startsWith("en-") ? "en" : "es";
}

/** Language for a visitor who is not signed in yet, from the browser's preferred language. */
export async function requestLocale(): Promise<UiLocale> {
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}
