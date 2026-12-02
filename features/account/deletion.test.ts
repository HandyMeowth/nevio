import { describe, expect, it } from "vitest";
import { cronRequestAllowed } from "@/features/account/access";
import { deletionDateLabel, deletionDeadline, isDeletionDue, purgeBefore } from "@/features/account/deletion";

describe("deletion dates", () => {
  it("adds 30 days across month and year boundaries", () => {
    expect(deletionDeadline(new Date("2026-01-01T00:00:00.000Z")).toISOString()).toBe("2026-01-31T00:00:00.000Z");
    expect(deletionDeadline(new Date("2026-01-31T00:00:00.000Z")).toISOString()).toBe("2026-03-02T00:00:00.000Z");
    expect(deletionDeadline(new Date("2025-12-15T00:00:00.000Z")).toISOString()).toBe("2026-01-14T00:00:00.000Z");
    expect(deletionDeadline(new Date("2024-02-01T00:00:00.000Z")).toISOString()).toBe("2024-03-02T00:00:00.000Z");
    expect(deletionDeadline(new Date("2025-02-01T00:00:00.000Z")).toISOString()).toBe("2025-03-03T00:00:00.000Z");
  });

  it("labels the deadline in the profile time zone", () => {
    const requested = new Date("2025-12-31T23:30:00.000Z");
    expect(deletionDateLabel(requested, "UTC")).toBe("30 Jan 2026");
    expect(deletionDateLabel(requested, "Europe/Madrid")).toBe("31 Jan 2026");
    expect(deletionDateLabel(requested, "Not/AZone")).toBe("30 Jan 2026");
    expect(deletionDateLabel(new Date("2026-01-31T00:00:00.000Z"), "UTC")).toBe("2 Mar 2026");
  });

  it("treats a request as due only after 30 days", () => {
    const requested = new Date("2026-01-01T00:00:00.000Z");
    const deadline = deletionDeadline(requested);
    expect(isDeletionDue(requested, deadline)).toBe(false);
    expect(isDeletionDue(requested, new Date(deadline.getTime() + 1))).toBe(true);
    expect(purgeBefore(new Date(deadline.getTime() + 1)) > requested.toISOString()).toBe(true);
    expect(isDeletionDue(requested, new Date(purgeBefore(deadline)))).toBe(false);
  });
});

describe("cron authorization", () => {
  it("accepts only the exact bearer secret when both secrets are present", () => {
    const secret = "cron-secret-value";
    const serviceRole = "service-role-value";
    expect(cronRequestAllowed({ authorization: `Bearer ${secret}`, cronSecret: secret, serviceRoleKey: serviceRole })).toBe(true);
    expect(cronRequestAllowed({ authorization: `Bearer ${secret} `, cronSecret: secret, serviceRoleKey: serviceRole })).toBe(false);
    expect(cronRequestAllowed({ authorization: secret, cronSecret: secret, serviceRoleKey: serviceRole })).toBe(false);
    expect(cronRequestAllowed({ authorization: "Bearer other-secret-value", cronSecret: secret, serviceRoleKey: serviceRole })).toBe(false);
    expect(cronRequestAllowed({ authorization: `Bearer ${secret}`, cronSecret: "", serviceRoleKey: serviceRole })).toBe(false);
    expect(cronRequestAllowed({ authorization: `Bearer ${secret}`, cronSecret: secret, serviceRoleKey: "  " })).toBe(false);
    expect(cronRequestAllowed({ authorization: null, cronSecret: secret, serviceRoleKey: serviceRole })).toBe(false);
  });
});
