import { describe, expect, it } from "vitest";
import { deadlinesForYear } from "@/features/taxes/calendar";
import { fiscalYearStrip } from "@/features/taxes/fiscal-year";

const deadlines = deadlinesForYear(2026);

describe("fiscalYearStrip", () => {
  it("marks what has passed, what is running and what is ahead", () => {
    const strip = fiscalYearStrip(2026, "2026-12-03", deadlines);
    expect(strip.quarters.map((quarter) => quarter.state)).toEqual(["past", "past", "past", "current"]);
    expect(strip.current?.quarter).toBe(4);
  });

  it("gives each quarter its last filing day and the models due", () => {
    const strip = fiscalYearStrip(2026, "2026-01-15", deadlines);
    expect(strip.quarters[0]?.models).toEqual(["130", "303"]);
    expect(strip.quarters[0]?.dueOn).toBe("2026-04-20");
    // The fourth quarter of 2026 is filed in 2027, after the weekend.
    expect(strip.quarters[3]?.dueOn).toBe("2027-02-01");
  });

  it("places today in the year, and nowhere when the day is outside it", () => {
    expect(fiscalYearStrip(2026, "2026-01-01", deadlines).todayPercent).toBeCloseTo(0.27, 1);
    expect(fiscalYearStrip(2026, "2026-07-02", deadlines).todayPercent).toBeCloseTo(50, 0);
    expect(fiscalYearStrip(2026, "2026-12-31", deadlines).todayPercent).toBe(100);
    expect(fiscalYearStrip(2026, "2027-02-01", deadlines).todayPercent).toBeNull();
    expect(fiscalYearStrip(2026, "2027-02-01", deadlines).current).toBeNull();
  });

  it("refuses a day that is not a date", () => {
    expect(() => fiscalYearStrip(2026, "tomorrow", deadlines)).toThrow();
  });
});
