import { describe, expect, it } from "vitest";
import { ruleAlertsDue } from "@/features/reminders/rule-alerts";
import { ruleChanges } from "@/features/taxes/rules/changes";

const all = ruleChanges();

describe("ruleAlertsDue", () => {
  it("sends the changes published since the user asked for alerts", () => {
    const due = ruleAlertsDue({ today: "2026-12-03", alertsOnSince: "2026-11-01T10:00:00Z", alreadySent: [] });
    expect(due.map((change) => change.id)).toEqual(all.map((change) => change.id));
  });

  it("says nothing about what happened before the user asked", () => {
    expect(ruleAlertsDue({ today: "2026-12-03", alertsOnSince: "2026-12-01T00:00:00Z", alreadySent: [] })).toEqual([]);
  });

  it("never repeats a change that already went out", () => {
    const first = all[0];
    if (!first) {
      throw new Error("no change");
    }
    const due = ruleAlertsDue({ today: "2026-12-03", alertsOnSince: "2026-01-01T00:00:00Z", alreadySent: [first.id] });
    expect(due.map((change) => change.id)).not.toContain(first.id);
    expect(due).toHaveLength(all.length - 1);
  });

  it("stops announcing a change once it is old, and never announces a future one", () => {
    expect(ruleAlertsDue({ today: "2027-03-01", alertsOnSince: "2026-01-01T00:00:00Z", alreadySent: [] })).toEqual([]);
    expect(ruleAlertsDue({ today: "2026-11-24", alertsOnSince: "2026-01-01T00:00:00Z", alreadySent: [] })).toEqual([]);
  });
});
