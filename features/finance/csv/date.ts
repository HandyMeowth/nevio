const dayMonthYear = /^(\d{2})([/.-])(\d{2})\2(\d{4})$/;
const dayMonthShortYear = /^(\d{2})([/.-])(\d{2})\2(\d{2})$/;
const yearMonthDay = /^(\d{4})-(\d{2})-(\d{2})$/;

function isRealDate(year: number, month: number, day: number): boolean {
  if (year < 1 || month < 1 || month > 12 || day < 1) {
    return false;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function iso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Calendar date as YYYY-MM-DD. The result is built from the fields, not from a zoned Date. */
export function parseBookingDate(value: string): string | null {
  const text = value.trim();
  const isoMatch = yearMonthDay.exec(text);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    return isRealDate(year, month, day) ? iso(year, month, day) : null;
  }

  const localMatch = dayMonthYear.exec(text);
  if (localMatch) {
    const day = Number(localMatch[1]);
    const month = Number(localMatch[3]);
    const year = Number(localMatch[4]);
    return isRealDate(year, month, day) ? iso(year, month, day) : null;
  }

  const shortMatch = dayMonthShortYear.exec(text);
  if (!shortMatch) {
    return null;
  }
  const day = Number(shortMatch[1]);
  const month = Number(shortMatch[3]);
  const year = 2000 + Number(shortMatch[4]);
  return isRealDate(year, month, day) ? iso(year, month, day) : null;
}
