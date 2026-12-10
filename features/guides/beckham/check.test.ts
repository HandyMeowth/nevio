import { describe, expect, it } from "vitest";
import { addSixMonths, beckhamVerdict } from "@/features/guides/beckham/check";

describe("Beckham Law check", () => {
  it("adds six months, keeping the end of a shorter month", () => {
    expect(addSixMonths("2026-03-15")).toBe("2026-09-15");
    expect(addSixMonths("2026-08-31")).toBe("2027-02-28");
    expect(addSixMonths("2026-12-01")).toBe("2027-06-01");
  });

  it("closes the door to residents and ordinary freelancers", () => {
    expect(beckhamVerdict({ residentBefore: true, reason: "employee", startDate: "", today: "2026-12-10" })).toEqual({ kind: "no", why: "resident" });
    expect(beckhamVerdict({ residentBefore: false, reason: "freelance", startDate: "2026-11-01", today: "2026-12-10" })).toEqual({ kind: "no", why: "freelance" });
  });

  it("gives the deadline and says when it has passed", () => {
    expect(beckhamVerdict({ residentBefore: false, reason: "enisa", startDate: "2026-09-01", today: "2026-12-10" })).toEqual({ kind: "maybe", deadline: "2027-03-01", late: false });
    expect(beckhamVerdict({ residentBefore: false, reason: "employee", startDate: "2026-01-10", today: "2026-12-10" })).toEqual({ kind: "maybe", deadline: "2026-07-10", late: true });
    expect(beckhamVerdict({ residentBefore: false, reason: "director", startDate: "", today: "2026-12-10" })).toEqual({ kind: "maybe", deadline: null, late: false });
  });
});
