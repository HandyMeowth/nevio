import { describe, expect, it } from "vitest";
import { estimateAnnualIrpf, type AnnualEstimateInput } from "@/features/taxes/annual-estimate";

/** An autónoma in Madrid: 40.000 € invoiced, 12.000 € of expenses, 15 % withheld by clients. */
const ana: AnnualEstimateInput = {
  community: "MD",
  on: "2026-12-31",
  activity: { incomeMinor: 4_000_000, expensesMinor: 1_200_000, simplifiedModality: true },
  household: {},
  employmentNetMinor: 0,
  withholdingsMinor: 600_000,
  instalmentsMinor: 150_000,
};

describe("the yearly estimate", () => {
  it("carries the activity through to what is left to pay", () => {
    const result = estimateAnnualIrpf(ana);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { estimate } = result;
    // 40.000 - 12.000 = 28.000; the flat item takes 10 %, so 25.200 € of net income.
    expect(estimate.activity.flatMinor).toBe(280_000);
    expect(estimate.baseMinor).toBe(2_520_000);
    expect(estimate.allowanceMinor).toBe(595_665);
    // Madrid's higher mínimo applies to its own half only; the state half uses the state's 5.550.
    expect(estimate.stateAllowanceMinor).toBe(555_000);
    // State: 2.862,75 on the base less 527,25. Madrid: 2.532,54 less 506,32.
    expect(estimate.quota.stateMinor).toBe(233_550);
    expect(estimate.quota.communityMinor).toBe(202_622);
    expect(estimate.quota.totalMinor).toBe(436_172);
  });

  it("gives her money back when the withholdings overshoot the tax", () => {
    const result = estimateAnnualIrpf(ana);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // 4.361,72 owed against 6.000 withheld and 1.500 paid in instalments.
    expect(result.estimate.balanceMinor).toBe(-313_828);
    expect(result.estimate.refund).toBe(true);
  });

  it("charges the same taxpayer more in Cataluña than in Madrid", () => {
    const madrid = estimateAnnualIrpf(ana);
    const catalonia = estimateAnnualIrpf({ ...ana, community: "CT" });
    expect(madrid.ok && catalonia.ok).toBe(true);
    if (!madrid.ok || !catalonia.ok) return;
    expect(catalonia.estimate.quota.communityMinor).toBe(235_975);
    // The state half is identical: same scale, and the state mínimo applies in both communities.
    expect(catalonia.estimate.quota.stateMinor).toBe(madrid.estimate.quota.stateMinor);
    expect(catalonia.estimate.stateAllowanceMinor).toBe(madrid.estimate.stateAllowanceMinor);
    expect(catalonia.estimate.quota.totalMinor - madrid.estimate.quota.totalMinor).toBe(33_353);
  });

  it("carries every rule it applied, with its sources", () => {
    const result = estimateAnnualIrpf(ana);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const ids = result.estimate.rules.map((rule) => rule.id);
    expect(ids).toContain("es.irpf.scale.state.2026");
    expect(ids).toContain("es.irpf.scale.community.md.2026");
    expect(ids).toContain("es.irpf.allowance.md.2026");
    expect(ids).toContain("es.simplified-direct-estimation.flat-expenses.2026");
    expect(result.estimate.sources.length).toBeGreaterThan(3);
  });

  it("says out loud that the savings base and the tax credits are not in it", () => {
    const result = estimateAnnualIrpf(ana);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const text = result.estimate.assumptions.join(" ");
    expect(text).toMatch(/savings base/);
    expect(text).toMatch(/no tax credits/);
  });

  it("names what it was not told rather than assuming zero", () => {
    const result = estimateAnnualIrpf({
      ...ana,
      household: undefined,
      employmentNetMinor: undefined,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.estimate.missing).toContain("employment-income");
    expect(result.estimate.missing).toContain("household");
  });

  it("refuses a year the rules do not cover rather than reusing 2026", () => {
    const result = estimateAnnualIrpf({ ...ana, on: "2027-12-31" });
    expect(result.ok).toBe(false);
  });

  it("adds employment income to the base and raises the tax with it", () => {
    const withSalary = estimateAnnualIrpf({ ...ana, employmentNetMinor: 1_000_000 });
    const without = estimateAnnualIrpf(ana);
    expect(withSalary.ok && without.ok).toBe(true);
    if (!withSalary.ok || !without.ok) return;
    expect(withSalary.estimate.baseMinor - without.estimate.baseMinor).toBe(1_000_000);
    expect(withSalary.estimate.quota.totalMinor).toBeGreaterThan(without.estimate.quota.totalMinor);
  });

  it("lowers the tax for a household with a child under three", () => {
    const withChild = estimateAnnualIrpf({
      ...ana,
      household: { descendants: [{ underThree: true }] },
    });
    const without = estimateAnnualIrpf(ana);
    expect(withChild.ok && without.ok).toBe(true);
    if (!withChild.ok || !without.ok) return;
    expect(withChild.estimate.allowanceMinor).toBeGreaterThan(without.estimate.allowanceMinor);
    expect(withChild.estimate.quota.totalMinor).toBeLessThan(without.estimate.quota.totalMinor);
  });
});

describe("the deduction for low employment income", () => {
  const employee: AnnualEstimateInput = {
    community: "MD",
    on: "2026-12-31",
    activity: { incomeMinor: 300_000, expensesMinor: 100_000, simplifiedModality: true },
    household: {},
    withholdingsMinor: 0,
    instalmentsMinor: 0,
  };
  // 18.000 € gross with 1.166,40 € of Social Security: 14.833,60 € net, less the art. 20 reduction.
  const net = 1_100_000;

  it("applies with a small activity and the gross pay stated", () => {
    const result = estimateAnnualIrpf({ ...employee, employmentNetMinor: net, employmentGrossMinor: 1_800_000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // 590,89 less 0,2 x (18.000 - 17.094) = 409,69, within the employment share of the tax.
    expect(result.estimate.employmentDeductionMinor).toBe(40_969);
    expect(result.estimate.rules.some((rule) => rule.id === "es.irpf.employment-deduction.2026")).toBe(true);
  });

  it("does not apply without the gross pay or with an activity above 6.500 €", () => {
    const noGross = estimateAnnualIrpf({ ...employee, employmentNetMinor: net });
    const bigActivity = estimateAnnualIrpf({ ...employee, activity: { incomeMinor: 1_500_000, expensesMinor: 100_000, simplifiedModality: true }, employmentNetMinor: net, employmentGrossMinor: 1_800_000 });
    expect(noGross.ok && noGross.estimate.employmentDeductionMinor).toBe(0);
    expect(bigActivity.ok && bigActivity.estimate.employmentDeductionMinor).toBe(0);
  });
});
