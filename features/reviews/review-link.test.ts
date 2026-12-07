import { describe, expect, it } from "vitest";
import { reviewAskDue } from "@/features/reviews/review-link";

describe("reviewAskDue", () => {
  const now = new Date("2026-12-07T12:00:00Z");
  it("waits 30 days after onboarding", () => {
    expect(reviewAskDue("2026-11-20T12:00:00Z", now)).toBe(false);
    expect(reviewAskDue("2026-11-07T12:00:00Z", now)).toBe(true);
    expect(reviewAskDue(null, now)).toBe(false);
  });
});
