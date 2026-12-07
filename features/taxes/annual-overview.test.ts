import { emptyAnnualEntries } from "@/features/profile/annual-entries";
import { describe, expect, it } from "vitest";
import type { StoredTaxSituation } from "@/features/profile/services/tax-situation-store";
import {
  annualIrpfOverview,
  assumedModalityAssumption,
  noCommunityMessage,
  noInstalmentsAssumption,
} from "@/features/taxes/annual-overview";

const eur = "EUR";

/**
 * 40.000 € invoiced with 15 % withheld, and 12.000 € of expenses, over the year.
 * The movement carries what actually landed in the bank, 34.000 €, not what was invoiced:
 * the 6.000 € withheld never reach the account.
 */
const rows = [
  { amountMinor: 3_400_000, currency: eur, vatTreatment: "no_vat" as const, withholdingPercent: 15, category: "client_receipt" },
  { amountMinor: -1_200_000, currency: eur, vatTreatment: "no_vat" as const, withholdingPercent: null, category: "telecom_software" },
];
const noInvoices = { baseMinor: 0, withholdingMinor: 0, invoices: 0 };

const madrid: StoredTaxSituation = {
  community: "MD",
  simplifiedModality: true,
  taxpayer: { birthYear: 1985, disability: "none", needsAssistance: false },
  members: [],
};

const base = {
  rows,
  issued: noInvoices,
  situation: madrid,
  entries: {
    ...emptyAnnualEntries(2026),
    instalmentsMinor: 150_000,
    employmentNetMinor: null,
    employmentWithholdingsMinor: null,
    savingsBaseMinor: null,
    savingsWithholdingsMinor: null,
  },
  fiscalYear: 2026,
};

describe("the yearly overview", () => {
  it("estimates from the same figures the quarterly form uses", () => {
    const result = annualIrpfOverview(base);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.estimate.baseMinor).toBe(2_520_000);
    expect(result.estimate.quota.totalMinor).toBe(436_172);
    // 6.000 € withheld by clients and 1.500 € of instalments, against 4.361,72 € owed.
    expect(result.estimate.balanceMinor).toBe(-313_828);
    expect(result.estimate.refund).toBe(true);
  });

  it("refuses to guess a community rather than picking one", () => {
    const result = annualIrpfOverview({ ...base, situation: { ...madrid, community: null } });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("no-community");
    expect(result.message).toBe(noCommunityMessage);
  });

  it("takes the modality from the profile, so the quarters and the year agree", () => {
    const plain = annualIrpfOverview({ ...base, situation: { ...madrid, simplifiedModality: false } });
    const simplified = annualIrpfOverview(base);
    expect(plain.ok && simplified.ok).toBe(true);
    if (!plain.ok || !simplified.ok) return;
    // Without the simplified modality there is no flat item, so the net income is higher.
    expect(plain.estimate.activity.flatMinor).toBe(0);
    expect(plain.estimate.baseMinor).toBeGreaterThan(simplified.estimate.baseMinor);
  });

  it("assumes the simplified modality when it was never asked, and says so", () => {
    const result = annualIrpfOverview({ ...base, situation: { ...madrid, simplifiedModality: null } });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.estimate.activity.flatMinor).toBeGreaterThan(0);
    expect(result.estimate.assumptions).toContain(assumedModalityAssumption);
  });

  it("counts the instalments already paid against what is owed", () => {
    const paid = annualIrpfOverview(base);
    const none = annualIrpfOverview({ ...base, entries: { ...base.entries, instalmentsMinor: 0 } });
    expect(paid.ok && none.ok).toBe(true);
    if (!paid.ok || !none.ok) return;
    // 1.500 € already paid is 1.500 € less to recover.
    expect(none.estimate.balanceMinor - paid.estimate.balanceMinor).toBe(150_000);
  });

  it("warns when it was never told what was already paid, instead of assuming nothing", () => {
    const result = annualIrpfOverview({ ...base, entries: { ...base.entries, instalmentsMinor: null } });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.estimate.assumptions).toContain(noInstalmentsAssumption);
    expect(result.estimate.missing).toContain("instalments");
  });

  it("taxes savings income on its own scale, apart from the activity", () => {
    const result = annualIrpfOverview({ ...base, entries: { ...base.entries, savingsBaseMinor: 500_000 } });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // The savings base never joins the general one: different scale, different quota.
    expect(result.estimate.baseMinor).toBe(2_520_000);
    expect(result.estimate.savingsBaseMinor).toBe(500_000);
    expect(result.estimate.totalQuotaMinor).toBe(
      result.estimate.quota.totalMinor + result.estimate.savingsQuota.totalMinor,
    );
  });

  it("says there is nothing to estimate when the year holds no movement", () => {
    const result = annualIrpfOverview({ ...base, rows: [] });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("no-figures");
  });

  it("adds the withholdings of a salary to those of the invoices", () => {
    const result = annualIrpfOverview({
      ...base,
      entries: { ...base.entries, employmentNetMinor: 1_000_000, employmentWithholdingsMinor: 200_000 },
    });
    const alone = annualIrpfOverview(base);
    expect(result.ok && alone.ok).toBe(true);
    if (!result.ok || !alone.ok) return;
    expect(result.estimate.baseMinor - alone.estimate.baseMinor).toBe(1_000_000);
    // The salary raises the tax, but its withholdings come off too.
    expect(result.estimate.quota.totalMinor).toBeGreaterThan(alone.estimate.quota.totalMinor);
  });

  it("lowers the tax for a household with two children", () => {
    const withChildren = annualIrpfOverview({
      ...base,
      situation: {
        ...madrid,
        members: [
          { relation: "descendant", birthYear: 2015, shared: false, disability: "none", needsAssistance: false },
          { relation: "descendant", birthYear: 2024, shared: false, disability: "none", needsAssistance: false },
        ],
      },
    });
    const alone = annualIrpfOverview(base);
    expect(withChildren.ok && alone.ok).toBe(true);
    if (!withChildren.ok || !alone.ok) return;
    expect(withChildren.estimate.quota.totalMinor).toBeLessThan(alone.estimate.quota.totalMinor);
  });
});
