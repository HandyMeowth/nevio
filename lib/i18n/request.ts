import { headers } from "next/headers";
import type { UiLocale } from "@/lib/i18n/locale";

/** The first language of an Accept-Language header decides: Spanish, otherwise English. */
export function localeFromAcceptLanguage(value: string | null | undefined): UiLocale {
  const first = (value ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  return first === "es" || first.startsWith("es-") ? "es" : "en";
}

/** Language for a visitor who is not signed in yet, from the browser's preferred language. */
export async function requestLocale(): Promise<UiLocale> {
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}
