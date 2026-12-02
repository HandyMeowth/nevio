import { describe, expect, it } from "vitest";
import { realDecretoLey432026Pending } from "@/features/taxes/rules/es/modelo-130-percentage";
import {
  modelo130Percentage2026,
  modelo130Percentage2027,
  modelo130PercentageRegistry,
  modelo130PercentageSubject,
} from "@/features/taxes/rules/es/modelo-130-percentage";
import {
  modelo130LowIncomeReduction2026,
  modelo130LowIncomeRegistry,
  modelo130LowIncomeSubject,
} from "@/features/taxes/rules/es/modelo-130-low-income-reduction";
import {
  simplifiedFlatExpenses2025,
  simplifiedFlatExpenses2026,
  simplifiedFlatExpensesRegistry,
  simplifiedFlatExpensesSubject,
} from "@/features/taxes/rules/es/simplified-flat-expenses";
import type { TaxRule } from "@/features/taxes/rules/types";

const consultedOn = "2026-12-02";

function expectConsulted(rule: TaxRule<unknown>) {
  expect(rule.jurisdiction).toBe("ES");
  expect(rule.version).toBe(consultedOn);
  expect(rule.sources.length).toBeGreaterThan(0);
  expect(rule.assumptions.length).toBeGreaterThan(0);
  for (const source of rule.sources) {
    expect(source.publisher).toBe("Agencia Tributaria");
    expect(source.consultedOn).toBe(consultedOn);
    expect(source.url.startsWith("https://")).toBe(true);
  }
}

describe("Modelo 130 percentage rules", () => {
  it("reviews 20% for fiscal year 2026 and keeps the 2027 rate as an unused draft", () => {
    expectConsulted(modelo130Percentage2026);
    expectConsulted(modelo130Percentage2027);
    expect(modelo130Percentage2026).toMatchObject({
      status: "reviewed",
      validFrom: "2026-01-01",
      validTo: "2026-12-31",
      value: { kind: "single", percent: 20 },
    });
    expect(modelo130Percentage2026.pendingLegalBasis).toBeUndefined();
    expect(modelo130Percentage2027).toMatchObject({
      status: "draft",
      validFrom: "2027-01-01",
      validTo: null,
      value: { kind: "turnover", standardPercent: 20, reducedPercent: 19, reducedWhenTurnoverBelowMinor: 25_000_000 },
      pendingLegalBasis: realDecretoLey432026Pending,
    });
    expect(realDecretoLey432026Pending.recheckOn).toBe("2026-12-28");
    expect(realDecretoLey432026Pending.reason).toContain("Real Decreto-ley 43/2026");

    expect(modelo130PercentageRegistry.applicable(modelo130PercentageSubject, "2026-01-01")?.id).toBe(modelo130Percentage2026.id);
    expect(modelo130PercentageRegistry.applicable(modelo130PercentageSubject, "2026-12-31")?.status).toBe("reviewed");
    expect(modelo130PercentageRegistry.applicable(modelo130PercentageSubject, "2025-12-31")).toBeNull();
    expect(modelo130PercentageRegistry.applicable(modelo130PercentageSubject, "2027-06-01")).toBeNull();
    expect(modelo130PercentageRegistry.rules.map((rule) => rule.id)).toContain(modelo130Percentage2027.id);
  });
});

describe("Modelo 130 low-income reduction", () => {
  it("stores the four euro bands for 2026 and nothing outside that year", () => {
    expectConsulted(modelo130LowIncomeReduction2026);
    expect(modelo130LowIncomeReduction2026.status).toBe("reviewed");
    expect(modelo130LowIncomeReduction2026.pendingLegalBasis).toBeUndefined();
    expect(modelo130LowIncomeReduction2026.value).toEqual({
      bands: [
        { upToMinor: 900_000, reductionMinor: 10_000 },
        { upToMinor: 1_000_000, reductionMinor: 7_500 },
        { upToMinor: 1_100_000, reductionMinor: 5_000 },
        { upToMinor: 1_200_000, reductionMinor: 2_500 },
      ],
      aboveBandsMinor: 0,
      noPriorActivityMinor: 10_000,
    });
    expect(modelo130LowIncomeRegistry.applicable(modelo130LowIncomeSubject, "2026-12-31")?.id).toBe(
      modelo130LowIncomeReduction2026.id,
    );
    expect(modelo130LowIncomeRegistry.applicable(modelo130LowIncomeSubject, "2025-12-31")).toBeNull();
    expect(modelo130LowIncomeRegistry.applicable(modelo130LowIncomeSubject, "2027-01-01")).toBeNull();
  });
});

describe("simplified flat expenses", () => {
  it("supersedes 5% for 2025 and reviews 10% for 2026, with no 2027 rule", () => {
    expectConsulted(simplifiedFlatExpenses2025);
    expectConsulted(simplifiedFlatExpenses2026);
    expect(simplifiedFlatExpenses2025).toMatchObject({
      status: "superseded",
      validFrom: "2025-01-01",
      validTo: "2025-12-31",
      value: { percent: 5, yearlyCapMinor: 200_000 },
    });
    expect(simplifiedFlatExpenses2025.pendingLegalBasis).toBeUndefined();
    expect(simplifiedFlatExpenses2026).toMatchObject({
      status: "reviewed",
      validFrom: "2026-01-01",
      validTo: "2026-12-31",
      value: { percent: 10, yearlyCapMinor: 300_000 },
      pendingLegalBasis: realDecretoLey432026Pending,
    });
    expect(simplifiedFlatExpenses2026.pendingLegalBasis).toEqual(modelo130Percentage2027.pendingLegalBasis);
    expect(simplifiedFlatExpensesRegistry.applicable(simplifiedFlatExpensesSubject, "2025-06-01")?.id).toBe(
      simplifiedFlatExpenses2025.id,
    );
    expect(simplifiedFlatExpensesRegistry.applicable(simplifiedFlatExpensesSubject, "2026-12-31")).toMatchObject({
      id: simplifiedFlatExpenses2026.id,
      status: "reviewed",
    });
    expect(simplifiedFlatExpensesRegistry.applicable(simplifiedFlatExpensesSubject, "2027-01-01")).toBeNull();
    expect(simplifiedFlatExpensesRegistry.rules).toHaveLength(2);
  });
});
