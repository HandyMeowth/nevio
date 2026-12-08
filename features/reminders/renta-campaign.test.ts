import { describe, expect, it } from "vitest";
import { rentaCampaigns, rentaRemindersDueOn } from "@/features/reminders/renta-campaign";

const campaign = [{ fiscalYear: 2026, opensOn: "2027-04-07", endsOn: "2027-06-30", source: "test" }];

describe("rentaRemindersDueOn", () => {
  it("reminds on the opening day and ten days before the end", () => {
    expect(rentaRemindersDueOn("2027-04-07", campaign)).toEqual([{ kind: "opens", fiscalYear: 2026, dueOn: "2027-04-07", daysBefore: 0, endsOn: "2027-06-30" }]);
    expect(rentaRemindersDueOn("2027-06-20", campaign)[0]?.kind).toBe("closing");
    expect(rentaRemindersDueOn("2027-05-01", campaign)).toEqual([]);
  });
  it("sends nothing while the dates are not official", () => {
    expect(rentaCampaigns.every((item) => item.opensOn === null || item.source !== null)).toBe(true);
    expect(rentaRemindersDueOn("2027-04-07", [{ fiscalYear: 2026, opensOn: null, endsOn: null, source: null }])).toEqual([]);
  });
});
