import { describe, expect, it } from "vitest";
import { resolvePeriod } from "@/features/finance/periods";

describe("resolvePeriod", () => {
  it("uses the profile time zone at a year boundary", () => {
    const instant = new Date("2025-12-31T23:30:00.000Z");
    const madrid = resolvePeriod({ preset: "this-month", timeZone: "Europe/Madrid", now: instant });
    const utc = resolvePeriod({ preset: "this-month", timeZone: "UTC", now: instant });
    expect(madrid).toMatchObject({ from: "2026-01-01", to: "2026-01-31", message: null });
    expect(utc).toMatchObject({ from: "2025-12-01", to: "2025-12-31", message: null });
    expect(resolvePeriod({ preset: "last-month", timeZone: "Europe/Madrid", now: instant })).toMatchObject({
      from: "2025-12-01",
      to: "2025-12-31",
    });
    expect(resolvePeriod({ preset: "this-year", timeZone: "Europe/Madrid", now: instant })).toMatchObject({
      from: "2026-01-01",
      to: "2026-12-31",
    });
    expect(resolvePeriod({ preset: "this-quarter", timeZone: "Europe/Madrid", now: instant })).toMatchObject({
      from: "2026-01-01",
      to: "2026-03-31",
    });
    expect(resolvePeriod({ preset: "this-year", timeZone: "UTC", now: instant })).toMatchObject({
      from: "2025-01-01",
      to: "2025-12-31",
    });
    expect(resolvePeriod({ preset: "this-quarter", timeZone: "UTC", now: instant })).toMatchObject({
      from: "2025-10-01",
      to: "2025-12-31",
    });
  });

  it("keeps the previous month on the last evening of the year", () => {
    const instant = new Date("2025-12-31T22:30:00.000Z");
    expect(resolvePeriod({ preset: "this-month", timeZone: "Europe/Madrid", now: instant })).toMatchObject({
      from: "2025-12-01",
      to: "2025-12-31",
    });
    expect(resolvePeriod({ preset: "last-month", timeZone: "Europe/Madrid", now: instant })).toMatchObject({
      from: "2025-11-01",
      to: "2025-11-30",
    });
  });

  it("handles the spring boundary and leap-year February", () => {
    const april = new Date("2026-03-31T22:30:00.000Z");
    expect(resolvePeriod({ preset: "this-month", timeZone: "Europe/Madrid", now: april })).toMatchObject({
      from: "2026-04-01",
      to: "2026-04-30",
    });
    expect(resolvePeriod({ preset: "last-month", timeZone: "Europe/Madrid", now: april })).toMatchObject({
      from: "2026-03-01",
      to: "2026-03-31",
    });
    expect(resolvePeriod({ preset: "this-quarter", timeZone: "Europe/Madrid", now: april })).toMatchObject({
      from: "2026-04-01",
      to: "2026-06-30",
    });
    const stillMarch = new Date("2026-03-31T21:30:00.000Z");
    expect(resolvePeriod({ preset: "this-quarter", timeZone: "Europe/Madrid", now: stillMarch })).toMatchObject({
      from: "2026-01-01",
      to: "2026-03-31",
    });
    expect(resolvePeriod({ preset: "last-month", timeZone: "Europe/Madrid", now: new Date("2024-03-01T00:30:00.000Z") })).toMatchObject({
      from: "2024-02-01",
      to: "2024-02-29",
    });
    expect(resolvePeriod({ preset: "last-month", timeZone: "Europe/Madrid", now: new Date("2025-03-01T00:30:00.000Z") })).toMatchObject({
      from: "2025-02-01",
      to: "2025-02-28",
    });
  });

  it("accepts a custom range and rejects an impossible one", () => {
    expect(
      resolvePeriod({
        preset: "custom",
        from: "2026-01-15",
        to: "2026-02-02",
        timeZone: "Europe/Madrid",
        now: new Date("2026-06-01T00:00:00.000Z"),
      }),
    ).toMatchObject({ from: "2026-01-15", to: "2026-02-02", message: null });
    expect(
      resolvePeriod({ preset: "custom", from: "2026-02-02", to: "2026-01-15", timeZone: "UTC", now: new Date("2026-06-01T00:00:00.000Z") }).message,
    ).toBe("The period is invalid.");
    expect(
      resolvePeriod({ preset: "custom", from: "2026-02-31", to: "2026-03-01", timeZone: "UTC", now: new Date("2026-06-01T00:00:00.000Z") }).message,
    ).toBe("The period is invalid.");
  });
});
