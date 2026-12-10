import { spainFilingRegistry } from "@/features/taxes/rules/es/filing-deadlines";
import { professionalWithholdingRegistry, vatRatesRegistry } from "@/features/taxes/rules/es/invoice-rates";
import { modelo130LowIncomeRegistry } from "@/features/taxes/rules/es/modelo-130-low-income-reduction";
import { modelo130PercentageRegistry } from "@/features/taxes/rules/es/modelo-130-percentage";
import { modelo303GeneralRegistry } from "@/features/taxes/rules/es/modelo-303-general";
import { retaBracketsRegistry } from "@/features/taxes/rules/es/reta-brackets";
import { retaNetIncomeRegistry } from "@/features/taxes/rules/es/reta-net-income";
import { annualReturnRegistry } from "@/features/taxes/rules/es/annual-return";
import { irpfAllowanceRules2026 } from "@/features/taxes/rules/es/irpf-allowances";
import { regionalCreditRules2026 } from "@/features/taxes/rules/es/regional-credits";
import { irpfCommunityScaleRules2026 } from "@/features/taxes/rules/es/irpf-community-scales";
import { irpfStateScaleRegistry } from "@/features/taxes/rules/es/irpf-scales";
import { savingsScaleRegistry } from "@/features/taxes/rules/es/savings-scale";
import { retaMultiActivityRefundRegistry } from "@/features/taxes/rules/es/reta-multi-activity-refund";
import { retaReducedContributionRegistry } from "@/features/taxes/rules/es/reta-reduced-contribution";
import { retaRatesRegistry } from "@/features/taxes/rules/es/reta-rates";
import { simplifiedFlatExpensesRegistry } from "@/features/taxes/rules/es/simplified-flat-expenses";
import { vatDeductionChecksRegistry } from "@/features/taxes/rules/es/vat-deduction-checks";
import { recargoEquivalenciaRegistry } from "@/features/taxes/rules/es/vat-recargo-equivalencia";
import { newActivityReductionRegistry } from "@/features/taxes/rules/es/new-activity-reduction";
import { pensionPlanLimitsRegistry } from "@/features/taxes/rules/es/pension-plan-limits";
import { employmentIncomeRegistry } from "@/features/taxes/rules/es/employment-income";
import { employmentDeductionRegistry, filingObligationRegistry } from "@/features/taxes/rules/es/salaried-return";
import { taxCreditsRegistry } from "@/features/taxes/rules/es/tax-credits";
import { rentalIncomeRegistry } from "@/features/taxes/rules/es/rental-income";
import { retirementPensionRegistry } from "@/features/taxes/rules/es/retirement-pension";
import type { PendingLegalBasis, RuleSource, RuleStatus } from "@/features/taxes/rules/types";

export const ruleTopics = ["vat", "income-tax", "contributions", "deadlines"] as const;

export type RuleTopic = (typeof ruleTopics)[number];

/** A rule as the public page shows it: where it comes from and since when, never its internal value. */
export type CatalogRule = {
  id: string;
  subject: string;
  topic: RuleTopic;
  /** The day NEVIO last checked the rule against its sources. */
  version: string;
  validFrom: string;
  validTo: string | null;
  status: RuleStatus;
  sources: readonly RuleSource[];
  assumptions: readonly string[];
  pendingLegalBasis: PendingLegalBasis | null;
};

const registries = [
  { topic: "vat", registry: vatRatesRegistry },
  { topic: "vat", registry: modelo303GeneralRegistry },
  { topic: "vat", registry: vatDeductionChecksRegistry },
  { topic: "vat", registry: recargoEquivalenciaRegistry },
  { topic: "income-tax", registry: modelo130PercentageRegistry },
  { topic: "income-tax", registry: modelo130LowIncomeRegistry },
  { topic: "income-tax", registry: simplifiedFlatExpensesRegistry },
  { topic: "income-tax", registry: irpfStateScaleRegistry },
  // The community half of the Renta: fifteen scales and the personal allowances. The page promises that
  // every figure comes from a rule in this list, and these decide half of everyone's yearly tax.
  { topic: "income-tax", registry: { rules: irpfCommunityScaleRules2026 } },
  { topic: "income-tax", registry: { rules: irpfAllowanceRules2026 } },
  // The communities' own credits, one rule per community, as each list is read from the manual.
  { topic: "income-tax", registry: { rules: regionalCreditRules2026 } },
  { topic: "income-tax", registry: savingsScaleRegistry },
  { topic: "income-tax", registry: professionalWithholdingRegistry },
  { topic: "income-tax", registry: annualReturnRegistry },
  { topic: "income-tax", registry: pensionPlanLimitsRegistry },
  { topic: "income-tax", registry: employmentIncomeRegistry },
  { topic: "income-tax", registry: employmentDeductionRegistry },
  { topic: "income-tax", registry: filingObligationRegistry },
  { topic: "income-tax", registry: taxCreditsRegistry },
  { topic: "income-tax", registry: rentalIncomeRegistry },
  { topic: "income-tax", registry: newActivityReductionRegistry },
  { topic: "contributions", registry: retaBracketsRegistry },
  { topic: "contributions", registry: retaRatesRegistry },
  { topic: "contributions", registry: retaNetIncomeRegistry },
  { topic: "contributions", registry: retaReducedContributionRegistry },
  { topic: "contributions", registry: retaMultiActivityRefundRegistry },
  { topic: "contributions", registry: retirementPensionRegistry },
  { topic: "deadlines", registry: spainFilingRegistry },
] as const;

/** Every rule the calculations can use, read from the registries themselves, so the page cannot drift from the code. */
export function ruleCatalog(): CatalogRule[] {
  return registries.flatMap(({ topic, registry }) =>
    registry.rules.map((rule) => ({
      id: rule.id,
      subject: rule.subject,
      topic,
      version: rule.version,
      validFrom: rule.validFrom,
      validTo: rule.validTo,
      status: rule.status,
      sources: rule.sources,
      assumptions: rule.assumptions,
      pendingLegalBasis: rule.pendingLegalBasis ?? null,
    })),
  );
}

/** The days on which rules were checked, newest first, with the rules checked that day. */
export function ruleChecks(rules: readonly CatalogRule[]): { date: string; ruleIds: string[] }[] {
  const byDate = new Map<string, string[]>();
  for (const rule of rules) {
    byDate.set(rule.version, [...(byDate.get(rule.version) ?? []), rule.id]);
  }
  return [...byDate.entries()].map(([date, ruleIds]) => ({ date, ruleIds })).sort((a, b) => b.date.localeCompare(a.date));
}
