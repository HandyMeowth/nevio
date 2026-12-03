import { describe, expect, it } from "vitest";
import { remindersDueOn } from "@/features/reminders/reminders";
import { upcomingDeadlines } from "@/features/taxes/calendar";

describe("remindersDueOn", () => {
  // The fourth quarter of 2026 is due on 1 February 2027 for Modelo 130 and Modelo 303.
  it("reminds 15 and 3 days before, once for both returns of the quarter", () => {
    for (const [today, daysBefore] of [
      ["2027-01-17", 15],
      ["2027-01-29", 3],
    ] as const) {
      expect(remindersDueOn(today, upcomingDeadlines(today))).toEqual([{ dueOn: "2027-02-01", daysBefore, fiscalYear: 2026, quarter: 4, models: ["130", "303"] }]);
    }
  });

  it("sends nothing on any other day", () => {
    for (const today of ["2026-12-03", "2027-01-16", "2027-01-18", "2027-01-30", "2027-02-01", "2027-02-02"]) {
      expect(remindersDueOn(today, upcomingDeadlines(today))).toEqual([]);
    }
  });
});
