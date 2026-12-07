import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("bank sync window", () => {
  it("reads back to the last sync with a week of overlap, never past 89 days", async () => {
    const { syncFrom, isExpired } = await import("@/features/banking/services/connections");
    const now = new Date("2026-12-07T12:00:00Z");
    expect(syncFrom(null, now)).toBe("2026-09-09");
    expect(syncFrom("2026-12-06T08:00:00Z", now)).toBe("2026-11-29");
    expect(syncFrom("2026-06-01T08:00:00Z", now)).toBe("2026-09-09");
    expect(isExpired({ validUntil: "2026-12-07T11:00:00Z" }, now)).toBe(true);
  });
});
