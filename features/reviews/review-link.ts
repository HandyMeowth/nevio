import type { UiLocale } from "@/lib/i18n/locale";

/**
 * NEVIO's review form on Trustpilot (page created by Benoit on 7 December 2026), in the reader's
 * language. Only real reviews from real users, never written or rewarded by NEVIO.
 */
export const reviewUrls: Record<UiLocale, string> = {
  es: "https://es.trustpilot.com/evaluate/nevio.stackedge.ai",
  en: "https://www.trustpilot.com/evaluate/nevio.stackedge.ai",
};
