import { deductibleContributionMinor, monthlyContributionMinor } from "@/features/retirement/estimate";
import { retaFromMovements } from "@/features/social-security/overview";
import { estimateAnnualIrpf } from "@/features/taxes/annual-estimate";
import type { CommunityId } from "@/features/taxes/communities";
import type { Household } from "@/features/taxes/personal-allowance";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { newActivityReduction2026 } from "@/features/taxes/rules/es/new-activity-reduction";
import { pensionPlanLimits2026 } from "@/features/taxes/rules/es/pension-plan-limits";
import { retaMultiActivityRefund2026 } from "@/features/taxes/rules/es/reta-multi-activity-refund";
import { retaReducedContribution2026 } from "@/features/taxes/rules/es/reta-reduced-contribution";
import { simplifiedFlatExpenses2026 } from "@/features/taxes/rules/es/simplified-flat-expenses";
import type { RuleSource } from "@/features/taxes/rules/types";

/**
 * "applied": NEVIO sees it is already in your figures. "possible": a saving you are not using yet.
 * "check": it may apply, but NEVIO cannot confirm a condition; the text says which.
 */
export type OpportunityStatus = "applied" | "possible" | "check";

export type OpportunityId =
  | "simplified-modality"
  | "pension-plan"
  | "new-activity-reduction"
  | "reduced-contribution"
  | "multi-activity-refund"
  | "missing-expenses";

export type Opportunity = {
  id: OpportunityId;
  status: OpportunityStatus;
  /** Estimated saving for the year, in cents. Null when NEVIO cannot put a figure on it. */
  savingMinor: number | null;
  /** Figures the text needs, in cents unless named otherwise. */
  figures: Record<string, number | string>;
  /** Expense categories with no business movement this year, for "missing-expenses". */
  missingCategories?: readonly string[];
  href: string;
  sources: readonly RuleSource[];
};

export type SavingsInput = {
  today: string;
  suggestion: Modelo130Suggestion | null;
  community: CommunityId | null;
  simplifiedModality: boolean | null;
  salaried: boolean;
  registrationStartDate: string | null;
  /** The household and the yearly figures the person entered, as the income tax estimate uses them. */
  household?: Household;
  employmentNetMinor?: number;
  /** Business movements of the year, with their bank label and signed amount in cents. */
  businessRows: readonly { category: string; amountMinor: number; bookingDate: string }[];
};

/** Expense labels most autónomos have and that are deductible when they serve the activity. */
export const commonExpenseCategories = ["telecom_software", "professional_services", "insurance", "energy"] as const;

const expenseSources: RuleSource[] = [
  {
    title: "Estimación directa normal: cálculo del rendimiento neto",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/3-impuesto-sobre-renta-personas-fisicas/3_4-estimacion-directa-normal/3_4_1-calculo-rendimiento-neto.html",
    consultedOn: "2026-12-04",
  },
  {
    title: "Suministros de la vivienda y gastos de manutención (Ley 6/2017)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa/principales-novedades-tributarias-introducidas-ley-6_2017.html",
    consultedOn: "2026-12-04",
  },
];

const fallbackCommunity: CommunityId = "MD";

function monthsBetween(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
}

function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const total = y * 12 + (m - 1) + months;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * The savings NEVIO can see in a person's own figures, each with the rule behind it. Shared by the
 * app and the demo. Every amount comes from the same annual estimate as the rest of the app.
 */
export function savingsOpportunities(input: SavingsInput): Opportunity[] {
  const out: Opportunity[] = [];
  const s = input.suggestion;
  const hasActivity = Boolean(s && s.counts.used > 0);
  const community = input.community ?? fallbackCommunity;
  const year = Number(input.today.slice(0, 4));
  const on = `${year}-12-31`;

  const quota = (simplified: boolean, baseReductionMinor = 0, extraExpensesMinor = 0): number | null => {
    if (!s) return null;
    const result = estimateAnnualIrpf({
      community,
      on,
      activity: { incomeMinor: s.incomeMinor, expensesMinor: s.expensesMinor + extraExpensesMinor, simplifiedModality: simplified },
      household: input.household,
      employmentNetMinor: input.employmentNetMinor,
      pensionContributionsMinor: baseReductionMinor,
      withholdingsMinor: 0,
      instalmentsMinor: 0,
    });
    return result.ok ? result.estimate.quota.totalMinor : null;
  };
  const simplified = input.simplifiedModality !== false;
  const today = quota(simplified);

  // 1. Simplified direct estimation and its flat item for hard-to-document expenses.
  if (hasActivity && s) {
    const withFlat = quota(true);
    const withoutFlat = quota(false);
    if (withFlat !== null && withoutFlat !== null) {
      const flat = simplifiedFlatExpenses2026.value;
      const saved = Math.max(0, withoutFlat - withFlat);
      out.push({
        id: "simplified-modality",
        status: input.simplifiedModality === true ? "applied" : input.simplifiedModality === false ? "possible" : "check",
        savingMinor: saved > 0 ? saved : null,
        figures: { percent: flat.percent, capMinor: flat.yearlyCapMinor },
        href: "/taxes",
        sources: simplifiedFlatExpenses2026.sources,
      });
    }
  }

  // 2. A pension plan for the self-employed (PPES), at the most the law lets you deduct.
  if (hasActivity && s && today !== null) {
    const net = s.incomeMinor - s.expensesMinor;
    const limits = pensionPlanLimits2026.value;
    const deductible = deductibleContributionMinor({ individualMinor: 0, ppesMinor: limits.generalLimitMinor + limits.selfEmployedExtraMinor, netIncomeMinor: net });
    const after = quota(simplified, deductible);
    if (deductible > 0 && after !== null && today - after > 0) {
      out.push({
        id: "pension-plan",
        status: "possible",
        savingMinor: Math.max(0, today - after),
        figures: { contributionMinor: deductible },
        href: "/retirement",
        sources: pensionPlanLimits2026.sources,
      });
    }
  }

  // 3. The 20% reduction for a new activity, in the first two years with a positive net income.
  const start = input.registrationStartDate;
  if (hasActivity && s && today !== null && start && Number(start.slice(0, 4)) >= year - 1) {
    const rule = newActivityReduction2026.value;
    const result = estimateAnnualIrpf({
      community,
      on,
      activity: { incomeMinor: s.incomeMinor, expensesMinor: s.expensesMinor, simplifiedModality: simplified },
      household: input.household,
      employmentNetMinor: input.employmentNetMinor,
      withholdingsMinor: 0,
      instalmentsMinor: 0,
    });
    const net = result.ok ? result.estimate.activity.netMinor : 0;
    if (net > 0) {
      const reduction = Math.round((Math.min(net, rule.netIncomeCapMinor) * rule.percent) / 100);
      // The reduction lowers the net income, so the general base, by the same amount.
      const after = quota(simplified, reduction);
      if (after !== null && today - after > 0) {
        out.push({
          id: "new-activity-reduction",
          status: "check",
          savingMinor: Math.max(0, today - after),
          figures: { percent: rule.percent, reductionMinor: reduction, start },
          href: "/taxes",
          sources: newActivityReduction2026.sources,
        });
      }
    }
  }

  // 4. The reduced contribution of the first twelve months.
  if (start) {
    const reduced = retaReducedContribution2026.value;
    const endsOn = addMonths(start, reduced.months);
    const monthsLeft = Math.max(0, monthsBetween(input.today, endsOn));
    if (input.today < endsOn) {
      const payments = input.businessRows.filter((row) => row.category === "social_contribution" && row.amountMinor < 0);
      const averagePaid = payments.length > 0 ? Math.round(payments.reduce((sum, row) => sum - row.amountMinor, 0) / payments.length) : null;
      const reta = retaFromMovements(s, input.today);
      const ordinary = reta ? monthlyContributionMinor(reta.steps.minimumBaseMinor, reta.steps.totalRateHundredthsOfPercent) : null;
      // Paying about the reduced amount means it is already applied.
      const applied = averagePaid !== null && averagePaid <= reduced.monthlyMinor + 2_000;
      const monthly = applied ? null : averagePaid ?? ordinary;
      out.push({
        id: "reduced-contribution",
        status: applied ? "applied" : "check",
        savingMinor: monthly !== null && monthly > reduced.monthlyMinor ? (monthly - reduced.monthlyMinor) * monthsLeft : null,
        figures: { monthlyMinor: reduced.monthlyMinor, endsOn, monthsLeft, paidMinor: averagePaid ?? 0 },
        href: "/social-security",
        sources: retaReducedContribution2026.sources,
      });
    }
  }

  // 5. The refund for people who also contribute as employees.
  if (input.salaried) {
    const refund = retaMultiActivityRefund2026.value;
    out.push({
      id: "multi-activity-refund",
      status: "check",
      savingMinor: null,
      figures: { thresholdMinor: refund.thresholdMinor, percent: refund.refundPercent },
      href: "/social-security",
      sources: retaMultiActivityRefund2026.sources,
    });
  }

  // 6. Usual expenses that do not appear among the business movements.
  if (hasActivity && today !== null) {
    const seen = new Set(input.businessRows.filter((row) => row.amountMinor < 0).map((row) => row.category));
    const missing = commonExpenseCategories.filter((category) => !seen.has(category));
    if (missing.length > 0) {
      const after = quota(simplified, 0, 10_000);
      out.push({
        id: "missing-expenses",
        status: "check",
        savingMinor: null,
        figures: { perHundredMinor: after !== null ? Math.max(0, today - after) : 0 },
        missingCategories: missing,
        href: "/transactions",
        sources: expenseSources,
      });
    }
  }

  return out;
}

/** The total of the savings NEVIO can put a figure on and that are not applied yet. */
export function possibleSavingsMinor(opportunities: readonly Opportunity[]): number {
  return opportunities.filter((item) => item.status !== "applied").reduce((sum, item) => sum + (item.savingMinor ?? 0), 0);
}
