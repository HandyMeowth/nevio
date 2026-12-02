import { parseBookingDate } from "@/features/finance/csv/date";

export const periodPresets = ["this-month", "last-month", "this-quarter", "this-year", "custom"] as const;

export type PeriodPreset = (typeof periodPresets)[number];

export type ResolvedPeriod = {
  preset: PeriodPreset;
  from: string | null;
  to: string | null;
  label: string;
  message: string | null;
};

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const presetLabels: Record<Exclude<PeriodPreset, "custom">, string> = {
  "this-month": "This month",
  "last-month": "Last month",
  "this-quarter": "This quarter",
  "this-year": "This year",
};

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function iso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function displayDate(value: string): string {
  const [year, month, day] = value.split("-");
  const monthName = monthNames[Number(month) - 1] ?? "";
  return `${Number(day)} ${monthName} ${year}`;
}

function rangeLabel(name: string, from: string, to: string): string {
  return `${name} · ${displayDate(from)} – ${displayDate(to)}`;
}

export function calendarDateInZone(instant: Date, timeZone: string): { year: number; month: number; day: number } {
  let zone = timeZone;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone }).format(instant);
  } catch {
    zone = "UTC";
  }
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new Error("The period is invalid.");
  }
  return { year, month, day };
}

function monthRange(year: number, month: number): { from: string; to: string } {
  return { from: iso(year, month, 1), to: iso(year, month, daysInMonth(year, month)) };
}

function shiftMonth(year: number, month: number, offset: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + offset;
  const nextYear = Math.floor(index / 12);
  return { year: nextYear, month: index - nextYear * 12 + 1 };
}

export function resolvePeriod(input: {
  preset?: string;
  from?: string;
  to?: string;
  timeZone: string;
  now: Date;
}): ResolvedPeriod {
  const requested = periodPresets.find((preset) => preset === input.preset) ?? "this-month";
  if (requested === "custom") {
    const from = parseBookingDate(input.from ?? "");
    const to = parseBookingDate(input.to ?? "");
    if (!from || !to || from > to) {
      return { preset: "custom", from: null, to: null, label: "Custom range", message: "The period is invalid." };
    }
    return { preset: "custom", from, to, label: rangeLabel("Custom range", from, to), message: null };
  }

  const today = calendarDateInZone(input.now, input.timeZone);
  if (requested === "this-year") {
    const from = iso(today.year, 1, 1);
    const to = iso(today.year, 12, 31);
    return { preset: requested, from, to, label: rangeLabel(presetLabels[requested], from, to), message: null };
  }
  if (requested === "this-quarter") {
    const startMonth = Math.floor((today.month - 1) / 3) * 3 + 1;
    const endMonth = startMonth + 2;
    const from = iso(today.year, startMonth, 1);
    const to = iso(today.year, endMonth, daysInMonth(today.year, endMonth));
    return { preset: requested, from, to, label: rangeLabel(presetLabels[requested], from, to), message: null };
  }
  const shifted = requested === "last-month" ? shiftMonth(today.year, today.month, -1) : today;
  const range = monthRange(shifted.year, shifted.month);
  return { preset: requested, ...range, label: rangeLabel(presetLabels[requested], range.from, range.to), message: null };
}
