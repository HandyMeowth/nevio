import { describe, expect, it } from "vitest";
import { estimateModelo130, modelo130UnsupportedPeriodMessage } from "@/features/taxes/modelo130";
import { readModelo130Form } from "@/features/taxes/modelo130-form";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.append(key, value);
  }
  return data;
}

const base: Record<string, string> = {
  quarter: "4",
  fiscalYear: "2026",
  income: "0,00",
  expenses: "0,00",
  simplified: "no",
  withholdings: "0.00",
  q1Filed: "not-filed",
  q1Box07: "",
  q2Filed: "not-filed",
  q2Box07: "",
  q3Filed: "not-filed",
  q3Box07: "",
  unusedNegativeResults: "0",
  priorYear: "no-activity",
  priorYearNet: "",
};

describe("Modelo 130 form amounts", () => {
  it("reads European and English amounts, including a signed box 07", () => {
    const read = readModelo130Form(
      form({
        ...base,
        income: "1.234,56",
        expenses: "100,00",
        simplified: "yes",
        withholdings: "10.50",
        q1Filed: "filed",
        q1Box07: "-20,00",
        q2Filed: "not-filed",
        q2Box07: "not-a-number",
        q3Filed: "filed",
        q3Box07: "1,234.50",
        unusedNegativeResults: "0.00",
        priorYear: "net-income",
        priorYearNet: "9.000,00",
      }),
    );
    expect(read.ok).toBe(true);
    if (!read.ok) {
      return;
    }
    expect(read.input).toMatchObject({
      quarter: 4,
      fiscalYear: 2026,
      incomeMinor: 123_456,
      deductibleExpensesMinor: 10_000,
      simplifiedModality: true,
      withholdingsMinor: 1_050,
      unusedNegativeResultsMinor: 0,
      earlierBox07: [{ filed: true, minor: -2_000 }, { filed: false }, { filed: true, minor: 123_450 }],
      priorYear: { kind: "net-income", minor: 900_000 },
    });
  });

  it("ignores the previous-year amount when there was no activity", () => {
    const read = readModelo130Form(form({ ...base, priorYear: "no-activity", priorYearNet: "not-a-number" }));
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(read.input.priorYear).toEqual({ kind: "no-activity" });
    }
  });

  it("refuses another quarter before it reads the amounts", () => {
    const read = readModelo130Form(form({ ...base, quarter: "3", fiscalYear: "2026", income: "" }));
    expect(read).toEqual({ ok: false, message: modelo130UnsupportedPeriodMessage, fieldErrors: {} });
  });

  it("reports an ambiguous amount and an empty one", () => {
    const read = readModelo130Form(form({ ...base, income: "1.000", expenses: "" }));
    expect(read.ok).toBe(false);
    if (!read.ok) {
      expect(read.fieldErrors.income).toMatch(/ambiguous/i);
      expect(read.fieldErrors.expenses).toMatch(/enter an amount/i);
    }
  });

  it("feeds a parsed European amount into the estimate", () => {
    const read = readModelo130Form(
      form({
        ...base,
        income: "10.000,00",
        expenses: "0,00",
        withholdings: "0,00",
        unusedNegativeResults: "0,00",
      }),
    );
    expect(read.ok).toBe(true);
    if (!read.ok) {
      return;
    }
    const result = estimateModelo130({ ...read.input, calculatedOn: "2026-12-02" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      // The form says no activity last year, so the 100 EUR reduction applies.
      expect(result.estimate.boxes["13"]).toBe(10_000);
      expect(result.estimate.boxes["19"]).toBe(190_000);
      expect(result.estimate.kind).toBe("estimate");
    }
  });
});
