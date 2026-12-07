import type { UiLocale } from "@/lib/i18n/locale";

/**
 * NEVIO's review form on Trustpilot (page created by Benoit on 7 December 2026), in the reader's
 * language. Only real reviews from real users, never written or rewarded by NEVIO.
 */
export const reviewUrls: Record<UiLocale, string> = {
  es: "https://es.trustpilot.com/evaluate/nevio.stackedge.ai",
  en: "https://www.trustpilot.com/evaluate/nevio.stackedge.ai",
};

/** Days of use before the overview asks for a review: long enough to have an opinion. */
export const reviewAskAfterDays = 30;

/** True once the person finished onboarding at least 30 days ago. */
export function reviewAskDue(onboardingCompletedAt: string | null, now: Date): boolean {
  if (!onboardingCompletedAt) return false;
  const since = Date.parse(onboardingCompletedAt);
  return Number.isFinite(since) && now.getTime() - since >= reviewAskAfterDays * 86_400_000;
}
