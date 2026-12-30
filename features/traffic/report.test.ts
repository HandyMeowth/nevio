import { describe, expect, it } from "vitest";
import { buildTrafficReport, trafficReportText, type SiteEventRow } from "@/features/traffic/report";

const now = new Date("2027-01-11T07:30:00Z");
const row = (daysAgo: number, partial: Partial<SiteEventRow>): SiteEventRow => ({
  at: new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
  kind: "view",
  path: "/",
  source: "direct",
  landing: false,
  ...partial,
});

describe("buildTrafficReport", () => {
  const rows = [
    row(1, { path: "/fr", source: "equinox", landing: true }),
    row(1, { path: "/demo/en", source: "equinox" }),
    row(1, { path: "/sign-up", source: "equinox" }),
    row(1, { kind: "signup", path: "/sign-up", source: "equinox" }),
    row(2, { path: "/", source: "google.com", landing: true }),
    row(9, { path: "/", source: "direct", landing: true }),
    row(20, { path: "/", source: "direct", landing: true }),
  ];
  const report = buildTrafficReport(rows, now);

  it("splits the last seven days from the seven before", () => {
    expect(report.week).toEqual({ visits: 2, views: 4, demo: 1, signUpPage: 1, signUps: 1 });
    expect(report.previousWeek).toEqual({ visits: 1, views: 1, demo: 0, signUpPage: 0, signUps: 0 });
  });
  it("ranks sources by accounts created, then by visits", () => {
    expect(report.sources).toEqual([
      { source: "equinox", visits: 1, signUps: 1 },
      { source: "google.com", visits: 1, signUps: 0 },
    ]);
  });
  it("writes the email with the figures", () => {
    const text = trafficReportText(report);
    expect(text).toContain("Visites : 2 (semaine d'avant : 1)");
    expect(text).toContain("- equinox : 1 visite, 1 compte créé");
    expect(text).toContain("- /fr : 1");
  });
});
