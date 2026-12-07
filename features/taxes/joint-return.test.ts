import { describe, expect, it } from "vitest";
import { compareJointReturn, returnTaxMinor } from "@/features/taxes/joint-return";

describe("compareJointReturn", () => {
  it("favours the joint return when the spouse earns nothing", () => {
    const result = compareJointReturn({
      community: "MD",
      person: { generalBaseMinor: 3_000_000, savingsBaseMinor: 0 },
      spouse: { generalBaseMinor: 0, savingsBaseMinor: 0 },
      household: {},
    });
    expect(result.better).toBe("joint");
    expect(result.jointSavingMinor).toBeGreaterThan(0);
  });

  it("favours two returns when both earn the same", () => {
    const result = compareJointReturn({
      community: "CT",
      person: { generalBaseMinor: 3_000_000, savingsBaseMinor: 0 },
      spouse: { generalBaseMinor: 3_000_000, savingsBaseMinor: 0 },
      household: {},
    });
    expect(result.better).toBe("individual");
  });

  it("matches one individual return for the person", () => {
    const person = returnTaxMinor({ community: "MD", generalBaseMinor: 3_000_000, savingsBaseMinor: 0, household: {} });
    const result = compareJointReturn({ community: "MD", person: { generalBaseMinor: 3_000_000, savingsBaseMinor: 0 }, spouse: { generalBaseMinor: 0, savingsBaseMinor: 0 }, household: {} });
    expect(result.individualMinor).toBe(person);
  });
});
