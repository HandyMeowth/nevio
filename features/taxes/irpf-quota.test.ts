import { describe, expect, it } from "vitest";
import { fullQuotaMinor, generalQuotaMinor, settlementMinor } from "@/features/taxes/irpf-quota";
import { irpfStateScale2026 } from "@/features/taxes/rules/es/irpf-scales";

const stateScale = irpfStateScale2026.value;

describe("the general quota", () => {
  it("taxes a 30.000 € base with the 5.550 € allowance at the state scale", () => {
    // 30.000 € sits in the 15 % band that starts at 20.200 €, where the printed cumulative
    // quota is 2.112,75 €: 2.112,75 + 15 % of 9.800 = 3.582,75 €. The allowance bears
    // 9,50 % of 5.550 = 527,25 €, which comes off. 3.582,75 - 527,25 = 3.055,50 €.
    expect(
      generalQuotaMinor({ scale: stateScale, baseMinor: 3_000_000, allowanceMinor: 555_000 }),
    ).toBe(305_550);
  });

  it("subtracts the allowance at the bottom brackets, not at the taxpayer's marginal rate", () => {
    const withAllowance = generalQuotaMinor({
      scale: stateScale,
      baseMinor: 6_000_000,
      allowanceMinor: 555_000,
    });
    const withoutAllowance = generalQuotaMinor({
      scale: stateScale,
      baseMinor: 6_000_000,
      allowanceMinor: 0,
    });
    // The relief is 9,50 % of 5.550 €, the first band's rate — not the 22,50 % this taxpayer
    // pays on their last euro. Taxing the allowance away would have saved them far more.
    expect(withoutAllowance - withAllowance).toBe(52_725);
  });

  it("owes nothing when the base does not reach the allowance", () => {
    expect(
      generalQuotaMinor({ scale: stateScale, baseMinor: 400_000, allowanceMinor: 555_000 }),
    ).toBe(0);
  });

  it("never returns a negative quota", () => {
    expect(
      generalQuotaMinor({ scale: stateScale, baseMinor: -1_000, allowanceMinor: 555_000 }),
    ).toBe(0);
  });
});

describe("the full quota", () => {
  it("adds the state and the community halves over the same figures", () => {
    const result = fullQuotaMinor({
      stateScale,
      communityScale: stateScale,
      baseMinor: 3_000_000,
      stateAllowanceMinor: 555_000,
      communityAllowanceMinor: 555_000,
    });
    expect(result.stateMinor).toBe(305_550);
    expect(result.communityMinor).toBe(305_550);
    expect(result.totalMinor).toBe(611_100);
  });

  it("keeps the community's own allowance out of the state half", () => {
    // Madrid sets a higher mínimo, but only "para el cálculo del gravamen autonómico".
    const result = fullQuotaMinor({
      stateScale,
      communityScale: stateScale,
      baseMinor: 3_000_000,
      stateAllowanceMinor: 555_000,
      communityAllowanceMinor: 595_665,
    });
    expect(result.stateMinor).toBe(305_550);
    // The larger allowance lowers the community half alone, by 9,50 % of the difference.
    expect(result.communityMinor).toBeLessThan(result.stateMinor);
    expect(result.stateMinor - result.communityMinor).toBe(3_863);
  });
});

describe("the settlement", () => {
  it("leaves a balance to pay when the payments fall short", () => {
    const result = settlementMinor({
      quotaMinor: 611_100,
      withholdingsMinor: 200_000,
      instalmentsMinor: 150_000,
    });
    expect(result.balanceMinor).toBe(261_100);
    expect(result.refund).toBe(false);
  });

  it("turns into a refund when the payments overshoot", () => {
    const result = settlementMinor({
      quotaMinor: 611_100,
      withholdingsMinor: 500_000,
      instalmentsMinor: 300_000,
    });
    expect(result.balanceMinor).toBe(-188_900);
    expect(result.refund).toBe(true);
  });
});
