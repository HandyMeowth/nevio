import type { SiteEventKind } from "@/features/traffic/visits";

export type SiteEventRow = { at: string; kind: SiteEventKind; path: string; source: string; landing: boolean };

export type TrafficTotals = { visits: number; views: number; demo: number; signUpPage: number; signUps: number };

export type TrafficReport = {
  week: TrafficTotals;
  previousWeek: TrafficTotals;
  sources: { source: string; visits: number; signUps: number }[];
  pages: { path: string; views: number }[];
};

const dayMs = 24 * 60 * 60 * 1000;

function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count > 1 ? many : one}`;
}

function totals(rows: readonly SiteEventRow[]): TrafficTotals {
  const views = rows.filter((row) => row.kind === "view");
  return {
    visits: views.filter((row) => row.landing).length,
    views: views.length,
    demo: views.filter((row) => row.path === "/demo" || row.path.startsWith("/demo/")).length,
    signUpPage: views.filter((row) => row.path === "/sign-up").length,
    signUps: rows.filter((row) => row.kind === "signup").length,
  };
}

/** The last seven days against the seven before, then where visits came from and what was read. */
export function buildTrafficReport(rows: readonly SiteEventRow[], now: Date): TrafficReport {
  const end = now.getTime();
  const weekStart = end - 7 * dayMs;
  const previousStart = end - 14 * dayMs;
  const week = rows.filter((row) => Date.parse(row.at) >= weekStart && Date.parse(row.at) < end);
  const previous = rows.filter((row) => Date.parse(row.at) >= previousStart && Date.parse(row.at) < weekStart);

  const bySource = new Map<string, { visits: number; signUps: number }>();
  const byPage = new Map<string, number>();
  for (const row of week) {
    if (row.kind === "view") {
      byPage.set(row.path, (byPage.get(row.path) ?? 0) + 1);
    }
    if (row.kind === "signup" || row.landing) {
      const entry = bySource.get(row.source) ?? { visits: 0, signUps: 0 };
      if (row.kind === "signup") {
        entry.signUps += 1;
      } else {
        entry.visits += 1;
      }
      bySource.set(row.source, entry);
    }
  }
  return {
    week: totals(week),
    previousWeek: totals(previous),
    sources: [...bySource.entries()]
      .map(([source, counts]) => ({ source, ...counts }))
      .sort((a, b) => b.signUps - a.signUps || b.visits - a.visits || a.source.localeCompare(b.source))
      .slice(0, 15),
    pages: [...byPage.entries()]
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
      .slice(0, 15),
  };
}

/** The owner's weekly email, in French: it is read by the owner only. */
export function trafficReportText(report: TrafficReport): string {
  const line = (label: string, key: keyof TrafficTotals) => `${label} : ${report.week[key]} (semaine d'avant : ${report.previousWeek[key]})`;
  const sources = report.sources.length
    ? report.sources.map((row) => `- ${row.source} : ${plural(row.visits, "visite")}, ${plural(row.signUps, "compte créé", "comptes créés")}`)
    : ["- aucune visite comptée"];
  const pages = report.pages.length ? report.pages.map((row) => `- ${row.path} : ${row.views}`) : ["- aucune page comptée"];
  return [
    "Les sept derniers jours sur nevio.stackedge.ai, pages publiques seulement.",
    "",
    line("Visites", "visits"),
    line("Pages vues", "views"),
    line("Pages de la démo ouvertes", "demo"),
    line("Page d'inscription ouverte", "signUpPage"),
    line("Comptes créés", "signUps"),
    "",
    "D'où viennent les visites :",
    ...sources,
    "",
    "Pages les plus lues :",
    ...pages,
    "",
    "Une visite est une arrivée sur le site. La provenance est le nom donné dans le lien (utm_source), sinon le site d'où vient le visiteur, sinon « direct ». Aucun cookie, aucun identifiant.",
  ].join("\n");
}
