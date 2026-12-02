import { describe, expect, it } from "vitest";
import { estimateReta, retaUnpublishedYearMessage, type RetaEstimate, type RetaEstimateInput } from "@/features/social-security/reta";

const calculatedOn = "2026-12-02";

function input(overrides: Partial<RetaEstimateInput> = {}): RetaEstimateInput {
  return {
    year: 2026,
    netIncomeMinor: 0,
    contributionsMinor: 0,
    companyPartner: false,
    calculatedOn,
    ...overrides,
  };
}

function estimate(overrides: Partial<RetaEstimateInput> = {}): RetaEstimate {
  const result = estimateReta(input(overrides));
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.estimate;
}

describe("RETA 2026 contribution range", () => {
  it("refuses every year other than 2026", () => {
    for (const year of [2025, 2027, 2028]) {
      const result = estimateReta(input({ year }));
      expect(result).toEqual({ ok: false, message: retaUnpublishedYearMessage });
    }
  });

  it("uses the first bracket for zero and for a loss", () => {
    for (const netIncomeMinor of [0, -1_200]) {
      const result = estimate(netIncomeMinor === 0 ? {} : { netIncomeMinor });
      expect(result.steps.deductionMinor).toBe(0);
      expect(result.steps.monthlyIncomeMinor).toBeLessThanOrEqual(0);
      expect(result.steps).toMatchObject({
        table: "reduced",
        bracket: 1,
        minimumBaseMinor: 65_359,
        maximumBaseMinor: 71_894,
        minimumContributionMinor: 20_588,
      });
    }
  });

  it("places each published edge on the bracket the bound describes", () => {
    const edges: { netIncomeMinor: number; monthlyIncomeMinor: number; table: "reduced" | "general"; bracket: number }[] = [
      { netIncomeMinor: 864_516, monthlyIncomeMinor: 67_000, table: "reduced", bracket: 1 },
      { netIncomeMinor: 864_528, monthlyIncomeMinor: 67_001, table: "reduced", bracket: 2 },
      { netIncomeMinor: 1_161_290, monthlyIncomeMinor: 90_000, table: "reduced", bracket: 2 },
      { netIncomeMinor: 1_161_303, monthlyIncomeMinor: 90_001, table: "reduced", bracket: 3 },
      { netIncomeMinor: 1_505_406, monthlyIncomeMinor: 116_669, table: "reduced", bracket: 3 },
      { netIncomeMinor: 1_505_419, monthlyIncomeMinor: 116_670, table: "general", bracket: 1 },
      { netIncomeMinor: 1_677_419, monthlyIncomeMinor: 130_000, table: "general", bracket: 1 },
      { netIncomeMinor: 1_677_432, monthlyIncomeMinor: 130_001, table: "general", bracket: 2 },
      { netIncomeMinor: 7_741_935, monthlyIncomeMinor: 600_000, table: "general", bracket: 11 },
      { netIncomeMinor: 7_741_948, monthlyIncomeMinor: 600_001, table: "general", bracket: 12 },
    ];

    for (const edge of edges) {
      const result = estimate({ netIncomeMinor: edge.netIncomeMinor });
      expect(result.steps.monthlyIncomeMinor).toBe(edge.monthlyIncomeMinor);
      expect(result.steps.table).toBe(edge.table);
      expect(result.steps.bracket).toBe(edge.bracket);
    }
  });

  it("uses the 3% deduction for a company partner", () => {
    const ordinary = estimate({ netIncomeMinor: 864_516 });
    const partner = estimate({ netIncomeMinor: 864_516, companyPartner: true });
    expect(ordinary.steps).toMatchObject({ deductionPercent: 7, monthlyIncomeMinor: 67_000, table: "reduced", bracket: 1 });
    expect(partner.steps).toMatchObject({
      deductionPercent: 3,
      deductionMinor: 25_935,
      monthlyIncomeMinor: 69_882,
      table: "reduced",
      bracket: 2,
    });
  });

  it("adds contributions back before the deduction", () => {
    const result = estimate({ netIncomeMinor: 1_000_000, contributionsMinor: 200_000 });
    expect(result.steps).toMatchObject({
      incomeAfterAddingContributionsMinor: 1_200_000,
      deductionPercent: 7,
      deductionMinor: 84_000,
      yearlyIncomeMinor: 1_116_000,
      monthlyIncomeMinor: 93_000,
      table: "reduced",
      bracket: 3,
    });
  });

  it("matches the published control contributions", () => {
    const first = estimate();
    const general = estimate({ netIncomeMinor: 1_548_387 });
    const top = estimate({ netIncomeMinor: 7_741_948 });
    const high = estimate({ netIncomeMinor: 7_741_935 });

    expect(first.steps.minimumBaseMinor).toBe(65_359);
    expect(first.steps.minimumContributionMinor).toBe(20_588);
    expect(general.steps).toMatchObject({ monthlyIncomeMinor: 120_000, minimumBaseMinor: 95_098, minimumContributionMinor: 29_956 });
    expect(top.steps).toMatchObject({ minimumBaseMinor: 192_810, minimumContributionMinor: 60_735 });
    expect(high.steps).toMatchObject({ maximumBaseMinor: 510_120, maximumContributionMinor: 160_688 });
    expect(first.steps.totalRateHundredthsOfPercent).toBe(3_150);
  });

  it("returns an estimate with the rules, the sources, and the inputs", () => {
    const result = estimate({ netIncomeMinor: 1_548_387, contributionsMinor: 0, companyPartner: false });
    expect(result.kind).toBe("estimate");
    expect(result.currency).toBe("EUR");
    expect(result.jurisdiction).toBe("ES");
    expect(result.period).toEqual({ year: 2026, from: "2026-01-01", to: "2026-12-31" });
    expect(result.calculatedOn).toBe(calculatedOn);
    expect(result.missing).toEqual([]);
    expect(result.rules.map((rule) => [rule.id, rule.version, rule.status, rule.pendingLegalBasis])).toEqual([
      ["es.reta.brackets.2026", "2026-12-02", "reviewed", null],
      ["es.reta.rates.2026", "2026-12-02", "reviewed", null],
      ["es.reta.net-income.2026", "2026-12-02", "reviewed", null],
    ]);
    expect(result.sources.map((source) => source.url)).toEqual([
      "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296",
      "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/10777/36537",
    ]);
    expect(result.assumptions.join(" ")).toMatch(/cuota reducida/);
    expect(result.inputs).toEqual(input({ netIncomeMinor: 1_548_387 }));
  });
});
