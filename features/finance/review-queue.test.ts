import { describe, expect, it } from "vitest";
import { reviewQueueTotal } from "@/features/finance/review-queue";

describe("review queue", () => {
  it("adds the three counts", () => {
    expect(reviewQueueTotal({ uncategorized: 2, unreviewed: 5, missingVat: 1 })).toBe(8);
  });

  it("is zero when there is nothing left to settle", () => {
    expect(reviewQueueTotal({ uncategorized: 0, unreviewed: 0, missingVat: 0 })).toBe(0);
  });
});
