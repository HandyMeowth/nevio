import { describe, expect, it } from "vitest";
import { retaMultiActivityRefundRegistry, retaMultiActivityRefundSubject } from "@/features/taxes/rules/es/reta-multi-activity-refund";
import { translateLine } from "@/lib/i18n/assumptions";

describe("refund for self-employed people who are also employees", () => {
  it("states the 2026 threshold, share and cap", () => {
    const rule = retaMultiActivityRefundRegistry.applicable(retaMultiActivityRefundSubject, "2026-06-30");
    expect(rule?.value).toEqual({ thresholdMinor: 1_732_368, refundPercent: 50, capPercentOfRetaContributions: 50, paidWithinMonths: 4 });
    expect(rule?.sources[0]?.url).toContain("seg-social.es");
  });

  it("covers no date outside 2026", () => {
    expect(retaMultiActivityRefundRegistry.applicable(retaMultiActivityRefundSubject, "2027-01-01")).toBeNull();
  });

  it("has a Spanish text for every assumption", () => {
    const rule = retaMultiActivityRefundRegistry.applicable(retaMultiActivityRefundSubject, "2026-06-30");
    for (const line of rule?.assumptions ?? []) {
      expect(translateLine(line, "es"), line).not.toBe(line);
    }
  });
});
