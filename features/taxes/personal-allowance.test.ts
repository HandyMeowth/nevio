import { describe, expect, it } from "vitest";
import { communities } from "@/features/taxes/communities";
import { personalAllowanceMinor } from "@/features/taxes/personal-allowance";
import { allowance2026, stateAllowance2026 } from "@/features/taxes/rules/es/irpf-allowances";

const state = stateAllowance2026.value;

describe("the personal allowance", () => {
  it("costs nothing to express for a taxpayer with no dependants", () => {
    expect(personalAllowanceMinor(state)).toBe(555_000);
    expect(personalAllowanceMinor(state, {})).toBe(555_000);
  });

  it("adds the age increments, the over-75 one on top of the over-65 one", () => {
    expect(personalAllowanceMinor(state, { over65: true })).toBe(670_000);
    expect(personalAllowanceMinor(state, { over75: true })).toBe(810_000);
  });

  it("counts descendants in order and raises the amount for a child under three", () => {
    // 5.550 + 2.400 (first) + 2.700 + 2.800 (second, under three) = 13.450 €
    expect(personalAllowanceMinor(state, { descendants: [{}, { underThree: true }] })).toBe(
      1_345_000,
    );
  });

  it("halves a dependant someone else also claims", () => {
    expect(personalAllowanceMinor(state, { descendants: [{ shared: true }] })).toBe(675_000);
    // An ascendant split between two siblings: 5.550 + half of 1.150 = 6.125 €
    expect(personalAllowanceMinor(state, { ascendants: [{ shared: true }] })).toBe(612_500);
  });

  it("keeps the fourth amount for a fifth child and beyond", () => {
    const four = personalAllowanceMinor(state, { descendants: [{}, {}, {}, {}] });
    const five = personalAllowanceMinor(state, { descendants: [{}, {}, {}, {}, {}] });
    expect(five - four).toBe(450_000);
  });
});

describe("disability and ascendants", () => {
  it("adds the assistance amount on a 65 % degree without being asked", () => {
    // 5.550 + 9.000 + 3.000 of assistance, which a 65 % degree carries on its own.
    expect(personalAllowanceMinor(state, { disability: "severe" })).toBe(1_755_000);
  });

  it("adds assistance below 65 % only when help is actually needed", () => {
    expect(personalAllowanceMinor(state, { disability: "standard" })).toBe(855_000);
    expect(personalAllowanceMinor(state, { disability: "standard", needsAssistance: true })).toBe(
      1_155_000,
    );
  });

  it("counts an ascendant, and more for one over 75", () => {
    expect(personalAllowanceMinor(state, { ascendants: [{}] })).toBe(670_000);
    expect(personalAllowanceMinor(state, { ascendants: [{ over75: true }] })).toBe(810_000);
  });

  it("gives La Rioja its own, higher amount for a descendant's disability", () => {
    const household = { descendants: [{ disability: "severe" as const }] };
    // 5.550 + 2.400 + 9.900 + 3.000 in La Rioja, against 9.000 under the state amounts.
    expect(personalAllowanceMinor(allowance2026("RI").value, household)).toBe(2_085_000);
    expect(personalAllowanceMinor(state, household)).toBe(1_995_000);
  });

  it("keeps La Rioja on the state amount for the taxpayer's own disability", () => {
    const own = { disability: "severe" as const };
    expect(personalAllowanceMinor(allowance2026("RI").value, own)).toBe(
      personalAllowanceMinor(state, own),
    );
  });
});

describe("the community amounts", () => {
  it("falls back to the state amounts where a community sets none", () => {
    expect(allowance2026("AR").id).toBe(stateAllowance2026.id);
    expect(allowance2026("CL").id).toBe(stateAllowance2026.id);
    expect(allowance2026("EX").id).toBe(stateAllowance2026.id);
  });

  it("gives Madrid, Galicia and Asturias their own taxpayer amount", () => {
    expect(allowance2026("MD").value.taxpayerMinor).toBe(595_665);
    expect(allowance2026("GA").value.taxpayerMinor).toBe(578_900);
    expect(allowance2026("AS").value.taxpayerMinor).toBe(610_500);
  });

  it("raises only what the Balearic norm lists", () => {
    const ib = allowance2026("IB").value;
    expect(ib.taxpayerMinor).toBe(state.taxpayerMinor);
    expect(ib.descendantMinor[0]).toBe(state.descendantMinor[0]);
    expect(ib.over65IncrementMinor).toBe(Math.round(state.over65IncrementMinor * 1.1));
    expect(ib.descendantMinor[3]).toBe(Math.round(state.descendantMinor[3] * 1.1));
    expect(ib.disabilitySevereMinor).toBe(Math.round(state.disabilitySevereMinor * 1.1));
  });

  it("is defined, sourced and dated for every community", () => {
    for (const community of communities) {
      const rule = allowance2026(community.id);
      expect(rule.value.taxpayerMinor, community.name).toBeGreaterThan(0);
      expect(rule.value.assistanceMinor, community.name).toBeGreaterThan(0);
      expect(rule.sources.length, community.name).toBeGreaterThan(0);
      expect(rule.validTo, community.name).toBe("2026-12-31");
      expect(rule.assumptions.join(" "), community.name).toMatch(/art\.|Ley|D\.\s?Leg/);
    }
  });

  it("leaves an autónomo in Madrid with one child better off than the state amounts", () => {
    const household = { descendants: [{}] };
    expect(personalAllowanceMinor(allowance2026("MD").value, household)).toBe(853_250);
    expect(personalAllowanceMinor(state, household)).toBe(795_000);
  });
});
