import { describe, expect, it } from "vitest";
import { overviewMetrics, overviewPeriod } from "@/features/dashboard/metrics";

describe("overview metrics", () => {
  it("does not present an empty shell as a financial result", () => {
    expect(overviewPeriod.hasActivity).toBe(false);
    expect(overviewMetrics.every((metric) => metric.amount === null && metric.state === "empty")).toBe(true);
  });

  it("keeps tax and social figures labeled as estimates that do not exist yet", () => {
    const estimates = overviewMetrics.filter((metric) => metric.kind === "estimate");
    expect(estimates.map((metric) => metric.id)).toEqual(["tax-reserve", "social"]);
    for (const metric of estimates) {
      expect(metric.detail.toLowerCase()).toContain("no estimate");
    }
  });
});
