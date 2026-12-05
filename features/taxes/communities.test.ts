import { describe, expect, it } from "vitest";
import { communities, communityName, isCommunityId, isForalTerritory } from "@/features/taxes/communities";

describe("the autonomous communities", () => {
  it("holds the fifteen of the common regime, each with a unique code", () => {
    expect(communities).toHaveLength(15);
    expect(new Set(communities.map((community) => community.id)).size).toBe(15);
  });

  it("reads a code back to its name", () => {
    expect(isCommunityId("CT")).toBe(true);
    expect(communityName("CT")).toBe("Cataluña");
    expect(isCommunityId("ZZ")).toBe(false);
  });

  it("keeps the foral territories out of the common regime and names them apart", () => {
    expect(isCommunityId("PV")).toBe(false);
    expect(isCommunityId("NC")).toBe(false);
    expect(isForalTerritory("PV")).toBe(true);
    expect(isForalTerritory("CT")).toBe(false);
  });
});
