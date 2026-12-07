import { describe, expect, it } from "vitest";
import { savingsBase } from "@/features/taxes/savings-base";

describe("savings base", () => {
  it("adds interest, dividends and net gains", () => {
    expect(savingsBase({ interestMinor: 10_000, dividendsMinor: 20_000, gainsMinor: 50_000, lossesMinor: 10_000 })).toEqual({ baseMinor: 70_000, carriedForwardMinor: 0 });
  });
  it("lets a net loss offset at most 25% of interest and dividends, and carries the rest", () => {
    expect(savingsBase({ interestMinor: 40_000, dividendsMinor: 0, gainsMinor: 0, lossesMinor: 30_000 })).toEqual({ baseMinor: 30_000, carriedForwardMinor: 20_000 });
  });
});
