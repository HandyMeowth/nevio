import { describe, expect, it } from "vitest";
import {
  annualEntriesSchema,
  emptyAnnualEntries,
  entriesAreCoherent,
} from "@/features/profile/annual-entries";

const empty = emptyAnnualEntries(2026);

describe("the yearly figures", () => {
  it("starts with nothing stated, which is not the same as zero", () => {
    expect(empty.instalmentsMinor).toBeNull();
    expect(empty.employmentNetMinor).toBeNull();
    expect(empty.savingsBaseMinor).toBeNull();
  });

  it("refuses an amount that cannot be one", () => {
    expect(annualEntriesSchema.safeParse({ ...empty, instalmentsMinor: -1 }).success).toBe(false);
    expect(annualEntriesSchema.safeParse({ ...empty, instalmentsMinor: 2_000_000_000 }).success).toBe(
      false,
    );
    expect(annualEntriesSchema.safeParse({ ...empty, instalmentsMinor: 150_000 }).success).toBe(true);
  });

  it("accepts zero, which states that nothing was paid", () => {
    expect(annualEntriesSchema.safeParse({ ...empty, instalmentsMinor: 0 }).success).toBe(true);
  });

  it("rejects withholdings with no income behind them", () => {
    expect(entriesAreCoherent(empty)).toBe(true);
    expect(entriesAreCoherent({ ...empty, employmentWithholdingsMinor: 200_000 })).toBe(false);
    expect(
      entriesAreCoherent({ ...empty, employmentWithholdingsMinor: 200_000, employmentNetMinor: 1_000_000 }),
    ).toBe(true);
    expect(entriesAreCoherent({ ...empty, savingsWithholdingsMinor: 5_000 })).toBe(false);
  });

  it("allows income with no withholdings, which is an ordinary case", () => {
    expect(entriesAreCoherent({ ...empty, employmentNetMinor: 1_000_000 })).toBe(true);
  });
});
