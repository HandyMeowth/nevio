import type { FilingDeadline } from "@/features/taxes/calendar";
import { isIsoDate } from "@/features/taxes/rules/dates";

export type QuarterState = "past" | "current" | "ahead";

export type FiscalQuarter = {
  quarter: 1 | 2 | 3 | 4;
  from: string;
  to: string;
  /** The last day to file that quarter, and the models due that day. */
  dueOn: string | null;
  models: string[];
  state: QuarterState;
};

export type FiscalYearStrip = {
  year: number;
  quarters: FiscalQuarter[];
  /** How far the year has run, from 0 to 100. Null when the day is outside the year. */
  todayPercent: number | null;
  current: FiscalQuarter | null;
};

const bounds: Record<1 | 2 | 3 | 4, { from: string; to: string }> = {
  1: { from: "-01-01", to: "-03-31" },
  2: { from: "-04-01", to: "-06-30" },
  3: { from: "-07-01", to: "-09-30" },
  4: { from: "-10-01", to: "-12-31" },
};

function dayOfYear(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return Math.floor((Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1) - Date.UTC(year ?? 0, 0, 1)) / 86_400_000);
}

/**
 * The tax year as one line: four quarters, the last day to file each of them, and where today sits.
 * It says what has passed, not what was filed: NEVIO does not know that.
 */
export function fiscalYearStrip(year: number, today: string, deadlines: readonly FilingDeadline[]): FiscalYearStrip {
  if (!isIsoDate(today)) {
    throw new Error("The day is not a calendar date.");
  }
  const quarters = ([1, 2, 3, 4] as const).map((quarter) => {
    const from = `${year}${bounds[quarter].from}`;
    const to = `${year}${bounds[quarter].to}`;
    const ofQuarter = deadlines.filter((deadline) => deadline.period.fiscalYear === year && deadline.period.quarter === quarter);
    const dueOn = ofQuarter.map((deadline) => deadline.dueOn).sort().at(-1) ?? null;
    const state: QuarterState = today > to ? "past" : today < from ? "ahead" : "current";
    return { quarter, from, to, dueOn, models: [...new Set(ofQuarter.map((deadline) => deadline.model))].sort(), state };
  });
  const insideYear = today >= `${year}-01-01` && today <= `${year}-12-31`;
  const daysInYear = dayOfYear(`${year}-12-31`) + 1;
  return {
    year,
    quarters,
    todayPercent: insideYear ? Math.min(100, Math.max(0, ((dayOfYear(today) + 1) / daysInYear) * 100)) : null,
    current: quarters.find((quarter) => quarter.state === "current") ?? null,
  };
}
