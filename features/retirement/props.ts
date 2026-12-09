import { retaFromMovements } from "@/features/social-security/overview";
import { totalRate } from "@/features/social-security/reta";
import type { RetirementPlannerProps } from "@/features/retirement/components/RetirementPlanner";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { retaBracketsRegistry, retaBracketsSubject } from "@/features/taxes/rules/es/reta-brackets";
import { retaRates2026 } from "@/features/taxes/rules/es/reta-rates";
import type { UiLocale } from "@/lib/i18n/locale";

/**
 * What the retirement screen needs, from the year's business figures. Shared by the app and the demo.
 * Null when no bracket table covers the day: the slider needs the lowest and the highest
 * contribution base, and those are figures of the law. They were once written here as a fallback,
 * which made the screen state two official amounts no rule stood behind.
 */
export function retirementProps(locale: UiLocale, suggestion: Modelo130Suggestion | null, today: string): RetirementPlannerProps | null {
  const reta = retaFromMovements(suggestion, today);
  const brackets = retaBracketsRegistry.applicable(retaBracketsSubject, today)?.value.brackets ?? [];
  if (brackets.length === 0) {
    return null;
  }
  const systemMinBaseMinor = Math.min(...brackets.map((bracket) => bracket.minimumBaseMinor));
  const systemMaxBaseMinor = Math.max(...brackets.map((bracket) => bracket.maximumBaseMinor));
  return {
    locale,
    rateHundredths: reta?.steps.totalRateHundredthsOfPercent ?? totalRate(retaRates2026.value) ?? 0,
    todayBaseMinor: reta?.steps.minimumBaseMinor ?? null,
    bracketMaxBaseMinor: reta?.steps.maximumBaseMinor ?? null,
    systemMinBaseMinor,
    systemMaxBaseMinor,
    activity: suggestion && suggestion.counts.used > 0 ? { incomeMinor: suggestion.incomeMinor, expensesMinor: suggestion.expensesMinor } : null,
  };
}
