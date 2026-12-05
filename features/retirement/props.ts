import { retaFromMovements } from "@/features/social-security/overview";
import { totalRate } from "@/features/social-security/reta";
import type { RetirementPlannerProps } from "@/features/retirement/components/RetirementPlanner";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { retaBracketsRegistry, retaBracketsSubject } from "@/features/taxes/rules/es/reta-brackets";
import { retaRates2026 } from "@/features/taxes/rules/es/reta-rates";
import type { UiLocale } from "@/lib/i18n/locale";

/** What the retirement screen needs, from the year's business figures. Shared by the app and the demo. */
export function retirementProps(locale: UiLocale, suggestion: Modelo130Suggestion | null, today: string): RetirementPlannerProps {
  const reta = retaFromMovements(suggestion, today);
  const brackets = retaBracketsRegistry.applicable(retaBracketsSubject, "2026-12-31")?.value.brackets ?? [];
  const systemMinBaseMinor = brackets.length > 0 ? Math.min(...brackets.map((bracket) => bracket.minimumBaseMinor)) : 65_359;
  const systemMaxBaseMinor = brackets.length > 0 ? Math.max(...brackets.map((bracket) => bracket.maximumBaseMinor)) : 510_120;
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
