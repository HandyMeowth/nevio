import { describe, expect, it } from "vitest";
import { communities, type CommunityId } from "@/features/taxes/communities";
import { scaleIsConsistent, scaleQuotaMinor } from "@/features/taxes/progressive-scale";
import { communityScale2026, irpfCommunityScales2026 } from "@/features/taxes/rules/es/irpf-community-scales";
import { irpfStateScale2026 } from "@/features/taxes/rules/es/irpf-scales";

/**
 * Three official scales print a quota a cent or two off their own arithmetic: Canarias, Asturias
 * and Extremadura. The published figure is what the AEAT applies, so it is carried as printed and
 * the check allows for the gap. Each rule says where its gap is.
 */
const toleranceMinor: Partial<Record<CommunityId, number>> = { AS: 1, CN: 2, EX: 1 };

describe("the community scales", () => {
  it("covers every common-regime community", () => {
    for (const community of communities) {
      expect(irpfCommunityScales2026[community.id]).toBeDefined();
    }
    expect(Object.keys(irpfCommunityScales2026)).toHaveLength(15);
  });

  it("starts each scale at zero and keeps its printed quotas consistent", () => {
    for (const community of communities) {
      const rule = communityScale2026(community.id);
      expect(rule.value[0]?.fromMinor, community.name).toBe(0);
      expect(rule.value[0]?.quotaAtStartMinor, community.name).toBe(0);
      expect(
        scaleIsConsistent(rule.value, toleranceMinor[community.id] ?? 0),
        community.name,
      ).toBe(true);
    }
  });

  it("carries the regional norm and the ministry source on every rule", () => {
    for (const community of communities) {
      const rule = communityScale2026(community.id);
      expect(rule.sources.length, community.name).toBeGreaterThan(0);
      expect(rule.assumptions.join(" "), community.name).toMatch(/art\.|Ley|D\.\s?Leg/);
      expect(rule.validFrom).toBe("2026-01-01");
      expect(rule.validTo).toBe("2026-12-31");
      expect(rule.status).toBe("reviewed");
    }
  });

  it("charges Madrid 3.146,94 € and Cataluña 3.655,00 € on a 30.000 € base", () => {
    // Madrid: 1.739,53 + 12,80 % of (30.000 - 19.004,63). Cataluña: 2.375,00 + 16 % of 8.000.
    expect(scaleQuotaMinor(communityScale2026("MD").value, 3_000_000)).toBe(314_694);
    expect(scaleQuotaMinor(communityScale2026("CT").value, 3_000_000)).toBe(365_500);
  });

  it("matches the quota Illes Balears prints at the start of its 30.000 € band", () => {
    expect(scaleQuotaMinor(communityScale2026("IB").value, 3_000_000)).toBe(351_000);
  });

  it("leaves the community free to tax more or less than the state on the same base", () => {
    const state = scaleQuotaMinor(irpfStateScale2026.value, 3_000_000);
    expect(scaleQuotaMinor(communityScale2026("MD").value, 3_000_000)).toBeLessThan(state);
    expect(scaleQuotaMinor(communityScale2026("CT").value, 3_000_000)).toBeGreaterThan(state);
  });
});
