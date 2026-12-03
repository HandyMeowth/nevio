import { describe, expect, it } from "vitest";
import { deadlinesForYear } from "@/features/taxes/calendar";
import { filingCalendarIcs } from "@/features/taxes/ics";

describe("filingCalendarIcs", () => {
  const file = filingCalendarIcs(deadlinesForYear(2026), "es", "20261203T120000Z", "https://nevio.stackedge.ai");

  it("is a calendar with one all-day event per quarter, naming both models", () => {
    expect(file.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(4);
    expect(file).toContain("SUMMARY:Último día: Modelo 130 y 303\\, 4T 2026");
  });

  it("puts the fourth quarter on the next working day after 30 January 2027", () => {
    expect(file).toContain("DTSTART;VALUE=DATE:20270201\r\nDTEND;VALUE=DATE:20270202");
  });

  it("uses CRLF only and unique identifiers", () => {
    expect(file.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
    const ids = file.match(/UID:.+/g) ?? [];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
