import type { BusinessInvoiceRow } from "@/features/finance/invoice-amounts";
import type { AnnualEntries } from "@/features/profile/annual-entries";
import type { StoredTaxSituation } from "@/features/profile/services/tax-situation-store";
import { estimateAnnualIrpf, type AnnualEstimate } from "@/features/taxes/annual-estimate";
import { householdOfRecords } from "@/features/taxes/household";
import { suggestModelo130 } from "@/features/taxes/modelo130-suggestion";

export type AnnualOverviewInput = {
  /** Business movements of the year, as the Modelo 130 reads them. */
  rows: readonly (BusinessInvoiceRow & { category: string })[];
  /** Invoices issued in the year: income counts at the invoice date, not the day it was paid. */
  issued: { baseMinor: number; withholdingMinor: number; invoices: number };
  situation: StoredTaxSituation | null;
  /** The figures the user stated for the year: instalments, employment income, savings. */
  entries: AnnualEntries;
  fiscalYear: number;
};

export type AnnualOverview =
  | { ok: true; estimate: AnnualEstimate }
  | { ok: false; reason: "no-community" | "no-figures" | "refused"; message: string };

export const noCommunityMessage =
  "Tell NEVIO which autonomous community you live in: the tax depends on it.";
export const assumedModalityAssumption =
  "You have not said which modality your activity falls under. NEVIO assumes estimación directa simplificada, the one that applies unless you give it up, and takes the flat item for hard-to-document expenses.";

export const noInstalmentsAssumption =
  "You have not said what you already paid in quarterly Modelo 130 instalments, so the estimate counts none. Each one you paid comes off what is left, or adds to what you get back.";

export const noFiguresMessage =
  "NEVIO has no business movements for this year yet, so there is nothing to estimate.";

/**
 * The yearly estimate for one user, from what NEVIO already holds. It reuses the figures the
 * quarterly Modelo 130 is built on, so the year and the quarters tell the same story.
 *
 * It refuses rather than guesses when the community is unknown: the regional scale and the
 * regional mínimo both depend on it, and picking one would be inventing the user's address.
 */
export function annualIrpfOverview(input: AnnualOverviewInput): AnnualOverview {
  const community = input.situation?.community ?? null;
  if (community === null) {
    return { ok: false, reason: "no-community", message: noCommunityMessage };
  }

  const figures = suggestModelo130(input.rows, input.issued);
  if (!figures || figures.counts.used === 0) {
    return { ok: false, reason: "no-figures", message: noFiguresMessage };
  }

  const household = input.situation
    ? householdOfRecords(input.situation.taxpayer, input.situation.members, input.fiscalYear)
    : {};

  // The modality is the user's answer, kept on the profile so the quarterly form and this
  // estimate cannot disagree. Unanswered, NEVIO assumes the one the law applies by default
  // and says so, rather than presenting its own assumption as the user's answer.
  const statedModality = input.situation?.simplifiedModality ?? null;
  const simplifiedModality = statedModality ?? true;

  const result = estimateAnnualIrpf({
    community,
    on: `${input.fiscalYear}-12-31`,
    activity: {
      incomeMinor: figures.incomeMinor,
      expensesMinor: figures.expensesMinor,
      simplifiedModality,
    },
    household,
    employmentNetMinor: input.entries.employmentNetMinor ?? undefined,
    employmentGrossMinor: input.entries.employmentGrossMinor ?? undefined,
    savingsBaseMinor: input.entries.savingsBaseMinor ?? undefined,
    withholdingsMinor:
      figures.withholdingsMinor +
      (input.entries.employmentWithholdingsMinor ?? 0) +
      (input.entries.savingsWithholdingsMinor ?? 0),
    instalmentsMinor: input.entries.instalmentsMinor ?? 0,
    rentalNetMinor: input.entries.rentalNetMinor ?? undefined,
    credits: {
      donationsMinor: input.entries.donationsMinor,
      donationsRecurring: input.entries.donationsRecurring,
      familyMinor: input.entries.familyCreditsMinor,
      regionalMinor: input.entries.regionalCreditsMinor,
    },
  });
  if (!result.ok) {
    return { ok: false, reason: "refused", message: result.message };
  }
  const assumptions = [...result.estimate.assumptions];
  const missing = [...result.estimate.missing];
  if (statedModality === null) {
    assumptions.push(assumedModalityAssumption);
  }
  if (input.entries.instalmentsMinor === null) {
    // The commonest way this estimate overstates a refund: four quarters paid and none counted.
    assumptions.push(noInstalmentsAssumption);
    missing.push("instalments");
  }

  return { ok: true, estimate: { ...result.estimate, assumptions, missing } };
}
