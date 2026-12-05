import { describe, expect, it } from "vitest";
import {
  birthYearIsPlausible,
  foralTerritoryMessage,
  planTaxSituationWrite,
  taxSituationSchema,
} from "@/features/profile/tax-situation";

describe("the tax situation", () => {
  it("accepts a taxpayer who answers nothing at all", () => {
    const parsed = taxSituationSchema.parse({});
    expect(parsed.autonomousCommunity).toBeNull();
    expect(parsed.disability).toBe("none");
    expect(parsed.members).toEqual([]);
  });

  it("takes the community whatever case it is typed in", () => {
    expect(taxSituationSchema.parse({ autonomousCommunity: "md" }).autonomousCommunity).toBe("MD");
    expect(taxSituationSchema.parse({ autonomousCommunity: " ct " }).autonomousCommunity).toBe("CT");
  });

  it("explains why the foral territories are refused instead of calling them invalid", () => {
    const result = taxSituationSchema.safeParse({ autonomousCommunity: "PV" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0]?.message).toBe(foralTerritoryMessage);
  });

  it("refuses a community that does not exist", () => {
    const result = taxSituationSchema.safeParse({ autonomousCommunity: "ZZ" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0]?.message).toMatch(/community you live in/);
  });

  it("treats a year of birth in the future as a typo", () => {
    expect(birthYearIsPlausible(1985, 2026)).toBe(true);
    expect(birthYearIsPlausible(null, 2026)).toBe(true);
    expect(birthYearIsPlausible(2030, 2026)).toBe(false);
  });

  it("caps the dependants so a broken form cannot write thousands of rows", () => {
    const many = Array.from({ length: 21 }, () => ({ relation: "descendant" as const }));
    expect(taxSituationSchema.safeParse({ members: many }).success).toBe(false);
  });

  it("fills in what a dependant did not say", () => {
    const parsed = taxSituationSchema.parse({ members: [{ relation: "descendant", birthYear: 2024 }] });
    expect(parsed.members[0]).toEqual({
      relation: "descendant",
      birthYear: 2024,
      shared: false,
      disability: "none",
      needsAssistance: false,
    });
  });

  it("plans a write that carries the user and every dependant", () => {
    const situation = taxSituationSchema.parse({
      autonomousCommunity: "GA",
      birthYear: 1985,
      members: [{ relation: "ascendant", birthYear: 1945, shared: true }],
    });
    const plan = planTaxSituationWrite("user-1", situation);
    expect(plan.userId).toBe("user-1");
    expect(plan.profile.autonomousCommunity).toBe("GA");
    expect(plan.members).toHaveLength(1);
    expect(plan.members[0]).toMatchObject({ relation: "ascendant", birthYear: 1945, shared: true });
  });
});
