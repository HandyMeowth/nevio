import { cookies, headers } from "next/headers";
import type { UiLocale } from "@/lib/i18n/locale";

export { isUiLocale, localeCookie, localeFromAcceptLanguage } from "@/lib/i18n/locale-choice";
import { isUiLocale, localeCookie, localeFromAcceptLanguage } from "@/lib/i18n/locale-choice";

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
