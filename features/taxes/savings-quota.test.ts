import { describe, expect, it } from "vitest";
import { savingsQuotaMinor, unusedAllowanceMinor } from "@/features/taxes/irpf-quota";
import { scaleIsConsistent } from "@/features/taxes/progressive-scale";
import { savingsScale2026 } from "@/features/taxes/rules/es/savings-scale";

const scale = savingsScale2026.value;
const noAllowance = { stateUnusedAllowanceMinor: 0, communityUnusedAllowanceMinor: 0 };

describe("the savings scale", () => {
  it("matches the quotas the AEAT prints at each band", () => {
    expect(scaleIsConsistent(scale)).toBe(true);
    expect(scale.map((band) => band.quotaAtStartMinor)).toEqual([0, 57_000, 519_000, 2_244_000, 3_594_000]);
  });

  it("taxes 10.000 € of savings at 1.980 €, both halves together", () => {
    // 19 % of the first 6.000 is 1.140, then 21 % of 4.000 is 840.
    const quota = savingsQuotaMinor({ scale, baseMinor: 1_000_000, ...noAllowance });
    expect(quota.stateMinor).toBe(99_000);
    expect(quota.communityMinor).toBe(99_000);
    expect(quota.totalMinor).toBe(198_000);
  });

  it("reaches 30 % at the top, not the 28 % of older years", () => {
    const top = scale[scale.length - 1];
    expect(top?.percentHundredths).toBe(1_500);
    expect((top?.percentHundredths ?? 0) * 2).toBe(3_000);
  });
});

describe("the allowance the general base could not absorb", () => {
  it("is what is left of it, never negative", () => {
    expect(unusedAllowanceMinor(555_000, 0)).toBe(555_000);
    expect(unusedAllowanceMinor(555_000, 76_276)).toBe(478_724);
    expect(unusedAllowanceMinor(555_000, 3_000_000)).toBe(0);
    expect(unusedAllowanceMinor(555_000, -100)).toBe(555_000);
  });

  it("comes off the savings base before the scale applies", () => {
    // 10.000 € of savings with the whole 5.550 € allowance left over:
    // 1.980 - 19 % of 5.550 = 1.980 - 1.054,50 = 925,50 €.
    const quota = savingsQuotaMinor({
      scale,
      baseMinor: 1_000_000,
      stateUnusedAllowanceMinor: 555_000,
      communityUnusedAllowanceMinor: 555_000,
    });
    expect(quota.totalMinor).toBe(92_550);
  });

  it("lets each half subtract its own leftover, because the minimums differ", () => {
    const quota = savingsQuotaMinor({
      scale,
      baseMinor: 1_000_000,
      stateUnusedAllowanceMinor: 555_000,
      communityUnusedAllowanceMinor: 595_665,
    });
    // Madrid grants more, so its half of the savings tax is the lower one.
    expect(quota.communityMinor).toBeLessThan(quota.stateMinor);
  });

  it("owes nothing when the leftover allowance covers the savings", () => {
    const quota = savingsQuotaMinor({
      scale,
      baseMinor: 300_000,
      stateUnusedAllowanceMinor: 555_000,
      communityUnusedAllowanceMinor: 555_000,
    });
    expect(quota.totalMinor).toBe(0);
  });
});
