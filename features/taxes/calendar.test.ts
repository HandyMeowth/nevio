import { describe, expect, it } from "vitest";
import { daysUntil, deadlinesForYear, formatCalendarDate, todayIso, upcomingDeadlines, type FilingDeadline } from "@/features/taxes/calendar";

function deadline(year: number, model: FilingDeadline["model"], quarter: FilingDeadline["period"]["quarter"]): FilingDeadline {
  const found = deadlinesForYear(year).find((item) => item.model === model && item.period.quarter === quarter);
  if (!found) {
    throw new Error(`Missing ${model} Q${quarter} ${year}.`);
  }
  return found;
}

describe("deadlinesForYear", () => {
  it("uses the consulted 2026 calendar and computes the other years", () => {
    const q4of2025 = deadline(2025, "130", 4);
    expect(q4of2025).toMatchObject({
      period: { fiscalYear: 2025, quarter: 4, from: "2025-10-01", to: "2025-12-31" },
      opensOn: "2026-01-01",
      dueOn: "2026-01-30",
      shiftedToNextWorkingDay: false,
      basis: "computed",
      ruleId: "es.modelo-130.quarterly-filing-window",
      ruleVersion: "2026-12-02",
    });
    expect(deadline(2025, "303", 4).dueOn).toBe("2026-01-30");

    expect(deadline(2026, "130", 1)).toMatchObject({ opensOn: "2026-04-01", dueOn: "2026-04-20", shiftedToNextWorkingDay: false, basis: "official-calendar" });
    expect(deadline(2026, "303", 2)).toMatchObject({ opensOn: "2026-07-01", dueOn: "2026-07-20", shiftedToNextWorkingDay: false, basis: "official-calendar" });
    expect(deadline(2026, "130", 3)).toMatchObject({ opensOn: "2026-10-01", dueOn: "2026-10-20", shiftedToNextWorkingDay: false, basis: "official-calendar" });
    expect(deadline(2026, "303", 4)).toMatchObject({
      period: { fiscalYear: 2026, quarter: 4, from: "2026-10-01", to: "2026-12-31" },
      opensOn: "2027-01-01",
      dueOn: "2027-02-01",
      shiftedToNextWorkingDay: true,
      basis: "official-calendar",
      ruleId: "es.modelo-303.quarterly-filing-window",
      ruleVersion: "2026-12-02",
    });

    expect(deadline(2027, "130", 1).dueOn).toBe("2027-04-20");
    expect(deadline(2027, "130", 2).dueOn).toBe("2027-07-20");
    expect(deadline(2027, "130", 3).dueOn).toBe("2027-10-20");
    expect(deadline(2027, "303", 4)).toMatchObject({
      opensOn: "2028-01-01",
      dueOn: "2028-01-31",
      shiftedToNextWorkingDay: true,
      basis: "computed",
    });

    for (const year of [2025, 2026, 2027]) {
      const rows = deadlinesForYear(year);
      expect(rows).toHaveLength(8);
      expect(new Set(rows.map((row) => row.basis))).toEqual(new Set([year === 2026 ? "official-calendar" : "computed"]));
      for (const row of rows) {
        expect(row.opensOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(row.dueOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(row.dueOn.includes("T")).toBe(false);
      }
    }
  });

  it("moves a Sunday closing day to Monday", () => {
    expect(deadline(2025, "130", 1)).toMatchObject({ dueOn: "2025-04-21", shiftedToNextWorkingDay: true, basis: "computed" });
    expect(deadline(2025, "303", 2)).toMatchObject({ dueOn: "2025-07-21", shiftedToNextWorkingDay: true, basis: "computed" });
    expect(deadline(2025, "130", 3)).toMatchObject({ dueOn: "2025-10-20", shiftedToNextWorkingDay: false });
  });

  it("refuses a fiscal year the reviewed rule does not cover", () => {
    expect(() => deadlinesForYear(2024)).toThrow(/No single filing rule/);
  });
});

describe("upcoming deadlines and calendar days", () => {
  it("keeps due dates in the current calendar year and the next one", () => {
    const december = upcomingDeadlines("2026-12-02").map((item) => `${item.model}:${item.dueOn}`);
    expect(december).toEqual([
      "130:2027-02-01",
      "303:2027-02-01",
      "130:2027-04-20",
      "303:2027-04-20",
      "130:2027-07-20",
      "303:2027-07-20",
      "130:2027-10-20",
      "303:2027-10-20",
    ]);

    const january = upcomingDeadlines("2026-01-15");
    expect(january.some((item) => item.model === "130" && item.dueOn === "2026-01-30" && item.period.fiscalYear === 2025)).toBe(true);
    expect(january.some((item) => item.dueOn === "2025-10-20")).toBe(false);
    expect(january.some((item) => item.dueOn === "2028-01-31")).toBe(false);

    const nextJanuary = upcomingDeadlines("2027-01-20").map((item) => item.dueOn);
    expect(nextJanuary).toContain("2027-02-01");
    expect(nextJanuary).toContain("2028-01-31");
  });

  it("counts whole calendar days and reads today in the profile time zone", () => {
    expect(daysUntil("2026-01-30", "2026-01-30")).toBe(0);
    expect(daysUntil("2027-01-30", "2027-02-01")).toBe(2);
    expect(daysUntil("2028-01-30", "2028-01-31")).toBe(1);
    expect(formatCalendarDate("2027-02-01")).toBe("1 Feb 2027");

    const instant = new Date("2025-12-31T23:30:00.000Z");
    expect(todayIso(instant, "Europe/Madrid")).toBe("2026-01-01");
    expect(todayIso(instant, "UTC")).toBe("2025-12-31");
    expect(deadline(2026, "130", 4).dueOn).toBe("2027-02-01");
  });
});

describe("withholding and EU returns", () => {
  it("closes 111 and 115 of the fourth quarter on 20 January and 349 with the 303", () => {
    const q4 = deadlinesForYear(2026, ["111", "115", "303", "349"]).filter((deadline) => deadline.period.quarter === 4);
    expect(Object.fromEntries(q4.map((deadline) => [deadline.model, deadline.dueOn]))).toEqual({ "111": "2027-01-20", "115": "2027-01-20", "303": "2027-02-01", "349": "2027-02-01" });
    expect(deadlinesForYear(2026).map((deadline) => deadline.model)).not.toContain("111");
  });
});
