import { isIsoDate } from "@/features/profile/values";

export { isIsoDate };

export function isoDate(year: number, month: number, day: number): string {
  const value = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (!isIsoDate(value)) {
    throw new Error(`Invalid calendar date: ${value}.`);
  }
  return value;
}

export function addCalendarDays(iso: string, days: number): string {
  if (!isIsoDate(iso) || !Number.isInteger(days)) {
    throw new Error("Invalid calendar date.");
  }
  const [year, month, day] = iso.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return isoDate(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate());
}

/** Sunday is 0 and Saturday is 6, from the UTC calendar day. */
export function weekdayIndex(iso: string): number {
  if (!isIsoDate(iso)) {
    throw new Error("Invalid calendar date.");
  }
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}
