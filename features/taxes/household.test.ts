import { describe, expect, it } from "vitest";
import { householdOfRecords, type StoredMember } from "@/features/taxes/household";

const adult = { birthYear: 1985, disability: "none" as const, needsAssistance: false };
const child = (birthYear: number | null, extra: Partial<StoredMember> = {}): StoredMember => ({
  relation: "descendant",
  birthYear,
  shared: false,
  disability: "none",
  needsAssistance: false,
  ...extra,
});

describe("the household read from the records", () => {
  it("starts the age increments above the threshold, not at it", () => {
    // "Edad superior a 65 años": someone turning 65 in the year does not get it yet.
    expect(householdOfRecords({ ...adult, birthYear: 1961 }, [], 2026).over65).toBe(false);
    expect(householdOfRecords({ ...adult, birthYear: 1960 }, [], 2026).over65).toBe(true);
    expect(householdOfRecords({ ...adult, birthYear: 1951 }, [], 2026).over75).toBe(false);
    expect(householdOfRecords({ ...adult, birthYear: 1950 }, [], 2026).over75).toBe(true);
  });

  it("counts a child until the year they turn three", () => {
    const born2024 = householdOfRecords(adult, [child(2024)], 2026).descendants ?? [];
    const born2023 = householdOfRecords(adult, [child(2023)], 2026).descendants ?? [];
    expect(born2024[0]?.underThree).toBe(true);
    expect(born2023[0]?.underThree).toBe(false);
  });

  it("ranks descendants oldest first, whatever order they were stored in", () => {
    const household = householdOfRecords(adult, [child(2020), child(2012), child(2016)], 2026);
    expect(household.descendants?.map((d) => d.underThree)).toEqual([false, false, false]);
    // The order decides which amount each child gets, so it must be the birth order.
    const ranked = householdOfRecords(adult, [child(2024), child(2010)], 2026);
    expect(ranked.descendants?.[0]?.underThree).toBe(false);
    expect(ranked.descendants?.[1]?.underThree).toBe(true);
  });

  it("puts a dependant with no birth year last and gives it no age increment", () => {
    const household = householdOfRecords(adult, [child(null), child(2024)], 2026);
    expect(household.descendants?.[0]?.underThree).toBe(true);
    expect(household.descendants?.[1]?.underThree).toBe(false);
  });

  it("leaves the taxpayer's increments out when the birth year is unknown", () => {
    const household = householdOfRecords({ ...adult, birthYear: null }, [], 2026);
    expect(household.over65).toBe(false);
    expect(household.over75).toBe(false);
  });

  it("carries disability, assistance and sharing through untouched", () => {
    const household = householdOfRecords(
      { birthYear: 1950, disability: "severe", needsAssistance: false },
      [
        child(2015, { shared: true, disability: "standard", needsAssistance: true }),
        { relation: "ascendant", birthYear: 1940, shared: true, disability: "none", needsAssistance: false },
      ],
      2026,
    );
    expect(household.disability).toBe("severe");
    expect(household.descendants?.[0]).toMatchObject({
      shared: true,
      disability: "standard",
      needsAssistance: true,
    });
    expect(household.ascendants?.[0]).toMatchObject({ over75: true, shared: true });
  });
});
