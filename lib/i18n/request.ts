import { cookies, headers } from "next/headers";
import { uiLocales, type UiLocale } from "@/lib/i18n/locale";

/** Where the chosen language is kept for a visitor who is not signed in. */
export const localeCookie = "nevio-locale";

/**
 * NEVIO is for self-employed people in Spain: Spanish is the default, also for a visitor
 * or a search engine that states no language. English only when it is the first language asked for.
 */
export function localeFromAcceptLanguage(value: string | null | undefined): UiLocale {
  const first = (value ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  return first === "en" || first.startsWith("en-") ? "en" : "es";
}

export function isUiLocale(value: string | null | undefined): value is UiLocale {
  return uiLocales.some((locale) => locale === value);
}

/**
 * Language for a visitor who is not signed in yet: the one chosen on the site if there is one,
 * otherwise the browser's preferred language.
 */
export async function requestLocale(): Promise<UiLocale> {
  const chosen = (await cookies()).get(localeCookie)?.value;
  if (isUiLocale(chosen)) {
    return chosen;
  }
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}
