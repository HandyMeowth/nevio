import { describe, expect, it } from "vitest";
import { parseHandoff } from "@/features/calculators/renta-handoff";

const now = Date.parse("2026-12-08T12:00:00Z");

describe("parseHandoff", () => {
  it("reads recent figures", () => {
    const raw = JSON.stringify({ grossMinor: 2_400_000, socialMinor: 155_520, withheldMinor: 310_000, savedAt: "2026-12-08T11:00:00Z" });
    expect(parseHandoff(raw, now)?.grossMinor).toBe(2_400_000);
  });
  it("drops old, broken or empty figures", () => {
    expect(parseHandoff(JSON.stringify({ grossMinor: 1, socialMinor: 0, withheldMinor: 0, savedAt: "2026-10-01T00:00:00Z" }), now)).toBeNull();
    expect(parseHandoff("{", now)).toBeNull();
    expect(parseHandoff(JSON.stringify({ grossMinor: 0, socialMinor: 0, withheldMinor: 0, savedAt: "2026-12-08T11:00:00Z" }), now)).toBeNull();
    expect(parseHandoff(null, now)).toBeNull();
  });
});
