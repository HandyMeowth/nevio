const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Calendar date from a YYYY-MM-DD prefix, without a zoned Date conversion. */
export function formatCalendarDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    return "Unknown date";
  }
  const month = months[Number(match[2]) - 1];
  if (!month) {
    return "Unknown date";
  }
  return `${Number(match[3])} ${month} ${match[1]}`;
}
