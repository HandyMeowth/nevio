import { calendarDateInZone } from "@/features/finance/periods";
import { addCalendarDays, isIsoDate, isoDate, weekdayIndex } from "@/features/taxes/rules/dates";
import {
  coreFilingModels,
  filingModels,
  filingSubject,
  spainFilingRegistry,
  type FilingModel,
  type FilingWindow,
  type QuarterlyFilingWindowValue,
} from "@/features/taxes/rules/es/filing-deadlines";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export type FilingDeadline = {
  model: FilingModel;
  period: {
    fiscalYear: number;
    quarter: 1 | 2 | 3 | 4;
    from: string;
    to: string;
  };
  opensOn: string;
  dueOn: string;
  shiftedToNextWorkingDay: boolean;
  ruleId: string;
  ruleVersion: string;
  basis: "official-calendar" | "computed";
};

const quarterSpan = {
  1: { from: { month: 1, day: 1 }, to: { month: 3, day: 31 } },
  2: { from: { month: 4, day: 1 }, to: { month: 6, day: 30 } },
  3: { from: { month: 7, day: 1 }, to: { month: 9, day: 30 } },
  4: { from: { month: 10, day: 1 }, to: { month: 12, day: 31 } },
} as const satisfies Record<FilingWindow["quarter"], { from: { month: number; day: number }; to: { month: number; day: number } }>;

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const weekendIndex = { saturday: 6, sunday: 0 } as const;

function ruleForYear(model: FilingModel, fiscalYear: number): TaxRule<QuarterlyFilingWindowValue> {
  const subject = filingSubject(model);
  const from = isoDate(fiscalYear, 1, 1);
  const to = isoDate(fiscalYear + 1, 1, 30);
  const start = spainFilingRegistry.applicable(subject, from);
  const end = spainFilingRegistry.applicable(subject, to);
  if (!start || !end || start.id !== end.id || start.version !== end.version) {
    throw new Error(`No single filing rule covers ${subject} from ${from} to ${to}.`);
  }
  if (start.value.model !== model) {
    throw new Error(`Filing rule ${start.id} does not match modelo ${model}.`);
  }
  return start;
}

function weekendIndexes(rule: TaxRule<QuarterlyFilingWindowValue>): Set<number> {
  if (rule.value.whenDeadlineIsNotAWorkingDay !== "next-working-day") {
    throw new Error(`Filing rule ${rule.id} has an unsupported shift.`);
  }
  if (rule.value.weekendDays.length !== 2) {
    throw new Error(`Filing rule ${rule.id} does not list Saturday and Sunday only.`);
  }
  return new Set(rule.value.weekendDays.map((day) => weekendIndex[day]));
}

function closingDate(closeOn: string, weekends: Set<number>): { dueOn: string; shiftedToNextWorkingDay: boolean } {
  let dueOn = closeOn;
  let shiftedToNextWorkingDay = false;
  while (weekends.has(weekdayIndex(dueOn))) {
    dueOn = addCalendarDays(dueOn, 1);
    shiftedToNextWorkingDay = true;
  }
  return { dueOn, shiftedToNextWorkingDay };
}

function windowOn(fiscalYear: number, point: FilingWindow["opens"]): string {
  return isoDate(fiscalYear + point.yearOffset, point.month, point.day);
}

export function deadlinesForYear(fiscalYear: number, models: readonly FilingModel[] = coreFilingModels): FilingDeadline[] {
  if (!Number.isInteger(fiscalYear)) {
    throw new Error("The fiscal year is invalid.");
  }

  const deadlines: FilingDeadline[] = [];
  for (const model of filingModels.filter((item) => models.includes(item))) {
    const rule = ruleForYear(model, fiscalYear);
    const weekends = weekendIndexes(rule);
    const official = rule.value.officialCalendarFiscalYears.includes(fiscalYear);
    const quarters = [...rule.value.windows].sort((left, right) => left.quarter - right.quarter);
    if (quarters.length !== 4 || quarters.some((item, index) => item.quarter !== index + 1)) {
      throw new Error(`Filing rule ${rule.id} does not list four quarters.`);
    }

    for (const quarterWindow of quarters) {
      const span = quarterSpan[quarterWindow.quarter];
      const closeOn = windowOn(fiscalYear, quarterWindow.closes);
      const shifted = closingDate(closeOn, weekends);
      deadlines.push({
        model,
        period: {
          fiscalYear,
          quarter: quarterWindow.quarter,
          from: isoDate(fiscalYear, span.from.month, span.from.day),
          to: isoDate(fiscalYear, span.to.month, span.to.day),
        },
        opensOn: windowOn(fiscalYear, quarterWindow.opens),
        dueOn: shifted.dueOn,
        shiftedToNextWorkingDay: shifted.shiftedToNextWorkingDay,
        ruleId: rule.id,
        ruleVersion: rule.version,
        basis: official ? "official-calendar" : "computed",
      });
    }
  }
  return deadlines;
}

export function upcomingDeadlines(today: string, models: readonly FilingModel[] = coreFilingModels): FilingDeadline[] {
  if (!isIsoDate(today)) {
    throw new Error("Invalid calendar date.");
  }
  const year = Number(today.slice(0, 4));
  const dueYears = new Set([String(year), String(year + 1)]);
  return [year - 1, year, year + 1]
    .flatMap((fiscalYear) => deadlinesForYear(fiscalYear, models))
    .filter((deadline) => deadline.dueOn >= today && dueYears.has(deadline.dueOn.slice(0, 4)))
    .sort((left, right) => {
      if (left.dueOn !== right.dueOn) {
        return left.dueOn < right.dueOn ? -1 : 1;
      }
      if (left.model !== right.model) {
        return left.model < right.model ? -1 : 1;
      }
      return left.period.quarter - right.period.quarter;
    });
}

export function daysUntil(today: string, dueOn: string): number {
  if (!isIsoDate(today) || !isIsoDate(dueOn)) {
    throw new Error("Invalid calendar date.");
  }
  const [fromYear, fromMonth, fromDay] = today.split("-").map(Number);
  const [toYear, toMonth, toDay] = dueOn.split("-").map(Number);
  const milliseconds = Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay);
  return Math.round(milliseconds / 86_400_000);
}

export function todayIso(now: Date, timeZone: string): string {
  const today = calendarDateInZone(now, timeZone);
  return isoDate(today.year, today.month, today.day);
}

export function formatCalendarDate(iso: string): string {
  if (!isIsoDate(iso)) {
    throw new Error("Invalid calendar date.");
  }
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${monthNames[month - 1]} ${year}`;
}

export function filingSourceNotes(models: readonly FilingModel[] = coreFilingModels): readonly { model: FilingModel; sources: readonly RuleSource[] }[] {
  return filingModels.filter((item) => models.includes(item)).map((model) => {
    const rule = spainFilingRegistry.applicable(filingSubject(model), "2026-06-01");
    if (!rule) {
      throw new Error(`No filing rule covers modelo ${model}.`);
    }
    return { model, sources: rule.sources };
  });
}
