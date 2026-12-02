import { describe, expect, it } from "vitest";
import { overviewMetrics, overviewPeriod } from "@/features/dashboard/metrics";

describe("overview metrics", () => {
  it("does not present an empty shell as a financial result", () => {
    expect(overviewPeriod.hasActivity).toBe(false);
    expect(overviewMetrics.every((metric) => metric.amount === null && metric.state === "empty")).toBe(true);
  });

  it("points tax and social cards at the estimate pages and shows no amount", () => {
    const estimates = overviewMetrics.filter((metric) => metric.kind === "estimate");
    expect(estimates.map((metric) => [metric.id, metric.href])).toEqual([
      ["tax-reserve", "/taxes"],
      ["social", "/social-security"],
    ]);
    for (const metric of estimates) {
      expect(metric.amount).toBeNull();
      expect(metric.detail.toLowerCase()).toContain("no amount");
      expect(metric.detail).not.toMatch(/\d+[.,]\d{2}/);
    }
  });
});
