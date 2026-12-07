import { describe, expect, it } from "vitest";
import { emptyAnnualEntries } from "@/features/profile/annual-entries";
import type { StoredTaxSituation } from "@/features/profile/services/tax-situation-store";
import { annualIrpfOverview, type AnnualOverviewInput } from "@/features/taxes/annual-overview";
import { translateLine } from "@/lib/i18n/assumptions";

const eur = "EUR";
const rows = [
  { amountMinor: 3_400_000, currency: eur, vatTreatment: "no_vat" as const, withholdingPercent: 15, category: "client_receipt" },
  { amountMinor: -1_200_000, currency: eur, vatTreatment: "no_vat" as const, withholdingPercent: null, category: "telecom_software" },
];

const situation: StoredTaxSituation = {
  community: "MD",
  simplifiedModality: true,
  taxpayer: { birthYear: 1985, disability: "none", needsAssistance: false },
  members: [],
};

function overviewWith(overrides: Partial<AnnualOverviewInput> = {}) {
  const result = annualIrpfOverview({
    rows,
    issued: { baseMinor: 0, withholdingMinor: 0, invoices: 0 },
    situation,
    entries: { ...emptyAnnualEntries(2026), instalmentsMinor: 150_000 },
    fiscalYear: 2026,
    ...overrides,
  });
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.estimate;
}

/**
 * Every shape of estimate a user can land on. A line that only appears in one of them is exactly
 * the line that goes stale unnoticed, because nobody sees that screen every day.
 */
const estimates = {
  "plain activity": overviewWith(),
  "with savings": overviewWith({
    entries: { ...emptyAnnualEntries(2026), instalmentsMinor: 150_000, savingsBaseMinor: 1_000_000 },
  }),
  "with a salary": overviewWith({
    entries: {
      ...emptyAnnualEntries(2026),
      instalmentsMinor: 150_000,
      employmentNetMinor: 1_000_000,
      employmentWithholdingsMinor: 200_000,
    },
  }),
  "with children": overviewWith({
    situation: {
      ...situation,
      members: [
        { relation: "descendant", birthYear: 2015, shared: false, disability: "none", needsAssistance: false },
      ],
    },
  }),
  "nothing stated": overviewWith({
    entries: emptyAnnualEntries(2026),
    situation: { ...situation, simplifiedModality: null },
  }),
};

describe("every assumption the Renta card shows", () => {
  it("has Spanish text, in every shape of estimate", () => {
    for (const [shape, estimate] of Object.entries(estimates)) {
      for (const line of estimate.assumptions) {
        // translateLine returns the English line unchanged when no Spanish text exists, which is
        // how 45 English sentences once reached a screen that is otherwise entirely in Spanish.
        expect(translateLine(line, "es"), `${shape}: ${line}`).not.toBe(line);
      }
    }
  });

  it("never denies a base the same estimate puts a figure on", () => {
    // A test cannot read meaning, so it checks the one claim that went stale twice: that savings
    // are out of scope. The day the estimate charges them, saying otherwise is a lie on screen.
    const denials = [
      /not included/i,
      /no está incluida/i,
      /does not tax|todavía no las grava/i,
      /not yet taxed/i,
    ];
    const withSavings = estimates["with savings"];
    expect(withSavings.savingsQuota.totalMinor).toBeGreaterThan(0);
    for (const line of withSavings.assumptions) {
      const spanish = translateLine(line, "es");
      if (!/ahorro|savings/i.test(line) && !/ahorro/i.test(spanish)) {
        continue;
      }
      for (const denial of denials) {
        expect(denial.test(line), `English: ${line}`).toBe(false);
        expect(denial.test(spanish), `Spanish: ${spanish}`).toBe(false);
      }
    }
  });

  it("states what it was not told, and only then", () => {
    expect(estimates["nothing stated"].missing).toContain("instalments");
    expect(estimates["plain activity"].missing).not.toContain("instalments");
  });
});
