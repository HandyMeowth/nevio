import { describe, expect, it } from "vitest";
import { modelo130Percentage2027 } from "@/features/taxes/rules/es/modelo-130-percentage";
import { simplifiedFlatExpenses2026 } from "@/features/taxes/rules/es/simplified-flat-expenses";
import {
  estimateModelo130,
  modelo130BoxOrder,
  modelo130UnsupportedPeriodMessage,
  type Modelo130Estimate,
  type Modelo130EstimateInput,
} from "@/features/taxes/modelo130";

const decreeUrl =
  "https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/noviembre/25/medidas-tributarias-introducidas-real-decreto-432026.html";

function input(overrides: Partial<Modelo130EstimateInput> = {}): Modelo130EstimateInput {
  return {
    quarter: 4,
    fiscalYear: 2026,
    incomeMinor: 0,
    deductibleExpensesMinor: 0,
    simplifiedModality: false,
    withholdingsMinor: 0,
    earlierBox07: [{ filed: false }, { filed: false }, { filed: false }],
    unusedNegativeResultsMinor: 0,
    // Above every band, so box 13 is zero unless a test sets the previous year.
    priorYear: { kind: "net-income", minor: 5_000_000 },
    calculatedOn: "2026-12-02",
    ...overrides,
  };
}

function estimate(overrides: Partial<Modelo130EstimateInput> = {}): Modelo130Estimate {
  const result = estimateModelo130(input(overrides));
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.estimate;
}

function expectIntegers(value: unknown): void {
  if (typeof value === "number") {
    expect(Number.isInteger(value)).toBe(true);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      expectIntegers(item);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      expectIntegers(item);
    }
  }
}

describe("Modelo 130 quarter gate", () => {
  it("refuses every period other than the fourth quarter of 2026", () => {
    for (const period of [
      { quarter: 1, fiscalYear: 2026 },
      { quarter: 2, fiscalYear: 2026 },
      { quarter: 3, fiscalYear: 2026 },
      { quarter: 4, fiscalYear: 2025 },
      { quarter: 4, fiscalYear: 2027 },
      { quarter: 4.2, fiscalYear: 2026 },
    ]) {
      const result = estimateModelo130(input({ ...period, incomeMinor: 1.5 }));
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.message).toBe(modelo130UnsupportedPeriodMessage);
      }
    }
  });
});

describe("Modelo 130 estimate", () => {
  it("calculates a positive fourth-quarter result from cumulative 2026 figures", () => {
    const result = estimate({
      incomeMinor: 1_000_000,
      deductibleExpensesMinor: 400_000,
      simplifiedModality: true,
      withholdingsMinor: 10_000,
      earlierBox07: [
        { filed: true, minor: 20_000 },
        { filed: true, minor: -5_000 },
        { filed: true, minor: 8_000 },
      ],
      priorYear: { kind: "net-income", minor: 1_500_000 },
    });

    expect(result.kind).toBe("estimate");
    expect(result.currency).toBe("EUR");
    expect(result.jurisdiction).toBe("ES");
    expect(result.calculatedOn).toBe("2026-12-02");
    expect(result.period).toEqual({
      quarter: 4,
      fiscalYear: 2026,
      from: "2026-10-01",
      to: "2026-12-31",
      cumulativeFrom: "2026-01-01",
      cumulativeTo: "2026-12-31",
    });
    expect(result.boxes).toEqual({
      "01": 1_000_000,
      "02": 460_000,
      "03": 540_000,
      "04": 108_000,
      "05": 28_000,
      "06": 10_000,
      "07": 70_000,
      "11": 0,
      "12": 70_000,
      "13": 0,
      "14": 70_000,
      "15": 0,
      "16": 0,
      "17": 70_000,
      "18": 0,
      "19": 70_000,
    });
    expect(result.amountMinor).toBe(70_000);
    expect(result.box19Meaning).toBe("to-pay");
    expect(result.missing).toEqual([]);
    expect(result.rules.map((rule) => rule.id)).toEqual([
      "es.modelo-130.percentage.2026",
      "es.modelo-130.low-income-reduction.2026",
      simplifiedFlatExpenses2026.id,
    ]);
    expect(result.rules[2]?.pendingLegalBasis).toEqual(simplifiedFlatExpenses2026.pendingLegalBasis);
    expect(result.rules.every((rule) => rule.status === "reviewed")).toBe(true);
    expect(JSON.stringify(result)).not.toContain(modelo130Percentage2027.id);
    expect(JSON.stringify(result)).not.toContain("reducedPercent");
    expect(result.sources.map((source) => source.url)).toContain(decreeUrl);
    expect(result.assumptions.join(" ")).toMatch(/does not decide which expenses are deductible/i);
    expect(modelo130BoxOrder.every((box) => Number.isInteger(result.boxes[box]))).toBe(true);
    expectIntegers(result);
  });

  it("keeps a negative net income from producing a payment on account", () => {
    const result = estimate({
      incomeMinor: 100_000,
      deductibleExpensesMinor: 400_000,
      simplifiedModality: true,
      withholdingsMinor: 5_000,
      earlierBox07: [
        { filed: true, minor: 20_000 },
        { filed: false },
        { filed: false },
      ],
    });

    expect(result.boxes["02"]).toBe(400_000);
    expect(result.boxes["03"]).toBe(-300_000);
    expect(result.boxes["04"]).toBe(0);
    expect(result.boxes["07"]).toBe(-25_000);
    expect(result.boxes["12"]).toBe(0);
    expect(result.boxes["19"]).toBe(0);
    expect(result.box19Meaning).toBe("negative-return");
    expect(result.rules.map((rule) => rule.id)).toContain(simplifiedFlatExpenses2026.id);
  });

  it("returns a negative declaration when withholdings exceed the payment on account", () => {
    const result = estimate({
      incomeMinor: 1_000_000,
      withholdingsMinor: 250_000,
    });

    expect(result.boxes["02"]).toBe(0);
    expect(result.boxes["04"]).toBe(200_000);
    expect(result.boxes["06"]).toBe(250_000);
    expect(result.boxes["07"]).toBe(-50_000);
    expect(result.boxes["12"]).toBe(0);
    expect(result.boxes["19"]).toBe(0);
    expect(result.box19Meaning).toBe("negative-return");
    expect(result.rules.map((rule) => rule.id)).not.toContain(simplifiedFlatExpenses2026.id);
    expect(result.sources.map((source) => source.url)).not.toContain(decreeUrl);
  });

  it("caps the simplified flat item at the yearly amount from the 2026 rule", () => {
    const capped = estimate({
      incomeMinor: 5_000_000,
      simplifiedModality: true,
    });
    expect(capped.boxes["02"]).toBe(simplifiedFlatExpenses2026.value.yearlyCapMinor);
    expect(capped.boxes["02"]).toBe(300_000);
    expect(capped.boxes["03"]).toBe(4_700_000);
    expect(capped.boxes["04"]).toBe(940_000);
    expect(capped.boxes["19"]).toBe(940_000);

    const exactCap = estimate({ incomeMinor: 3_000_000, simplifiedModality: true });
    expect(exactCap.boxes["02"]).toBe(300_000);

    const roundedOntoCap = estimate({ incomeMinor: 3_000_006, simplifiedModality: true });
    expect(roundedOntoCap.boxes["02"]).toBe(300_000);

    const halfUpOntoCap = estimate({ incomeMinor: 2_999_995, simplifiedModality: true });
    expect(halfUpOntoCap.boxes["02"]).toBe(300_000);

    const underCap = estimate({ incomeMinor: 2_999_994, simplifiedModality: true });
    expect(underCap.boxes["02"]).toBe(299_999);
  });

  it("applies each low-income band on its exact upper bound and steps down one cent later", () => {
    const bands = [
      { prior: 0, reduction: 10_000 },
      { prior: -100, reduction: 10_000 },
      { prior: 900_000, reduction: 10_000 },
      { prior: 900_001, reduction: 7_500 },
      { prior: 1_000_000, reduction: 7_500 },
      { prior: 1_000_001, reduction: 5_000 },
      { prior: 1_100_000, reduction: 5_000 },
      { prior: 1_100_001, reduction: 2_500 },
      { prior: 1_200_000, reduction: 2_500 },
      { prior: 1_200_001, reduction: 0 },
    ];
    for (const band of bands) {
      const result = estimate({
        incomeMinor: 1_000_000,
        priorYear: { kind: "net-income", minor: band.prior },
      });
      expect(result.boxes["13"], `prior ${band.prior}`).toBe(band.reduction);
      expect(result.boxes["19"], `prior ${band.prior}`).toBe(200_000 - band.reduction);
    }

    const noActivity = estimate({ incomeMinor: 1_000_000, priorYear: { kind: "no-activity" } });
    // No activity last year counts as zero net income: the 100 EUR reduction applies.
    expect(noActivity.boxes["13"]).toBe(10_000);
    expect(noActivity.boxes["19"]).toBe(190_000);
  });

  it("limits unused negative results to box 14", () => {
    const capped = estimate({
      incomeMinor: 1_000_000,
      unusedNegativeResultsMinor: 500_000,
    });
    expect(capped.boxes["14"]).toBe(200_000);
    expect(capped.boxes["15"]).toBe(200_000);
    expect(capped.boxes["17"]).toBe(0);
    expect(capped.boxes["19"]).toBe(0);
    expect(capped.box19Meaning).toBe("negative-return");

    const partial = estimate({
      incomeMinor: 1_000_000,
      unusedNegativeResultsMinor: 50_000,
    });
    expect(partial.boxes["15"]).toBe(50_000);
    expect(partial.boxes["17"]).toBe(150_000);
    expect(partial.boxes["19"]).toBe(150_000);
    expect(partial.box19Meaning).toBe("to-pay");
  });

  it("does not use a carry-forward when box 14 is negative", () => {
    const result = estimate({
      incomeMinor: 40_000,
      unusedNegativeResultsMinor: 80_000,
      priorYear: { kind: "net-income", minor: 900_000 },
    });
    expect(result.boxes["04"]).toBe(8_000);
    expect(result.boxes["12"]).toBe(8_000);
    expect(result.boxes["13"]).toBe(10_000);
    expect(result.boxes["14"]).toBe(-2_000);
    expect(result.boxes["15"]).toBe(0);
    expect(result.boxes["17"]).toBe(result.boxes["14"]);
    expect(result.boxes["19"]).toBe(-2_000);
    expect(result.box19Meaning).toBe("negative-return");
  });

  it("rounds percentages to the cent, half up", () => {
    const payment = [
      { income: 1, box04: 0 },
      { income: 2, box04: 0 },
      { income: 3, box04: 1 },
      { income: 122, box04: 24 },
      { income: 123, box04: 25 },
      { income: 125, box04: 25 },
      { income: 29, box04: 6 },
    ];
    for (const row of payment) {
      const result = estimate({ incomeMinor: row.income });
      expect(result.boxes["04"], `20% of ${row.income}`).toBe(row.box04);
      expect(result.boxes["19"], `20% of ${row.income}`).toBe(row.box04);
    }

    const flat = [
      { income: 4, box02: 0 },
      { income: 5, box02: 1 },
      { income: 14, box02: 1 },
      { income: 15, box02: 2 },
    ];
    for (const row of flat) {
      const result = estimate({ incomeMinor: row.income, simplifiedModality: true });
      expect(result.boxes["02"], `10% of ${row.income}`).toBe(row.box02);
    }

    const halfCent = estimate({ incomeMinor: 5, simplifiedModality: true });
    expect(halfCent.boxes["03"]).toBe(4);
    expect(halfCent.boxes["04"]).toBe(1);
  });

  it("rejects an amount that is not a whole number of cents", () => {
    const result = estimateModelo130(input({ incomeMinor: 1.2 }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toMatch(/whole number of cents/);
    }
  });
});
