import type { DeductionChecks } from "@/features/taxes/deduction-checks";
import type { Modelo303Estimate } from "@/features/taxes/modelo303";

export type FilingCheckId = "noMovements" | "missingDetails" | "otherCurrency" | "receiptsWithoutVat" | "withoutDocument" | "transport" | "unlinkedReceipts";

export type FilingCheck = {
  id: FilingCheckId;
  /** stop: the file would not say what you mean. look: worth a second look before you file. */
  level: "stop" | "look";
  /** How many movements it concerns, or an amount in cents for receiptsWithoutVat. */
  count: number;
};

/**
 * What to look at before downloading the file for the tax agency. Every check counts
 * something the estimate already knows: nothing is guessed and no figure is changed.
 */
/** Receipts of the quarter that no issued invoice claims. Only counted when the user issues invoices in NEVIO. */
export type ReceiptLinkCheck = { issuesInvoices: boolean; unlinkedReceipts: number };

export function filingChecks(estimate: Modelo303Estimate, deduction: DeductionChecks | null, links: ReceiptLinkCheck | null = null): FilingCheck[] {
  const checks: FilingCheck[] = [];
  if (estimate.counts.used === 0) {
    checks.push({ id: "noMovements", level: "stop", count: 0 });
  }
  if (estimate.counts.missingDetails > 0) {
    checks.push({ id: "missingDetails", level: "stop", count: estimate.counts.missingDetails });
  }
  if (estimate.counts.otherCurrency > 0) {
    checks.push({ id: "otherCurrency", level: "look", count: estimate.counts.otherCurrency });
  }
  if (estimate.receiptsWithoutVatMinor > 0) {
    checks.push({ id: "receiptsWithoutVat", level: "look", count: estimate.receiptsWithoutVatMinor });
  }
  if (deduction && deduction.withoutDocument > 0) {
    checks.push({ id: "withoutDocument", level: "look", count: deduction.withoutDocument });
  }
  if (deduction && deduction.transport > 0) {
    checks.push({ id: "transport", level: "look", count: deduction.transport });
  }
  // An invoice counts at its date and the movement that paid it is skipped. A receipt no invoice
  // claims is either a sale invoiced outside NEVIO, or the same sale about to be counted twice.
  if (links && links.issuesInvoices && links.unlinkedReceipts > 0) {
    checks.push({ id: "unlinkedReceipts", level: "stop", count: links.unlinkedReceipts });
  }
  return checks;
}
