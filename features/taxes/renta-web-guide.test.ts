import { describe, expect, it } from "vitest";
import { emptyAnnualEntries } from "@/features/profile/annual-entries";
import { rentaWebGuide } from "@/features/taxes/renta-web-guide";

describe("rentaWebGuide", () => {
  it("always shows the activity and the instalments", () => {
    expect(rentaWebGuide(emptyAnnualEntries(2026), null).map((row) => row.id)).toEqual(["activity", "instalments"]);
  });
  it("adds a row for each figure the person entered", () => {
    const rows = rentaWebGuide({ ...emptyAnnualEntries(2026), employmentNetMinor: 1, savingsBaseMinor: 2, rentalNetMinor: -3, donationsMinor: 4, spouseGeneralBaseMinor: 0 }, null);
    expect(rows.map((row) => row.id)).toEqual(["activity", "instalments", "employment", "savings", "gains", "rental", "donations", "joint"]);
  });
});
