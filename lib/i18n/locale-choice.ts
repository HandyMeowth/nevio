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

/** The language of a visitor who is not signed in, from the cookie and the request header alone. */
export function visitorLocale(cookie: string | null | undefined, acceptLanguage: string | null | undefined): UiLocale {
  return isUiLocale(cookie) ? cookie : localeFromAcceptLanguage(acceptLanguage);
}
