const gracePeriodMs = 30 * 24 * 60 * 60 * 1000;

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export function deletionDeadline(requestedAt: Date): Date {
  return new Date(requestedAt.getTime() + gracePeriodMs);
}

export function isDeletionDue(requestedAt: Date, now: Date): boolean {
  return now.getTime() > deletionDeadline(requestedAt).getTime();
}

export function purgeBefore(now: Date): string {
  return new Date(now.getTime() - gracePeriodMs).toISOString();
}

function calendarParts(instant: Date, timeZone: string): { year: number; month: number; day: number } {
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
  return { year, month, day };
}

export function deletionDateLabel(requestedAt: Date, timeZone: string): string {
  const { year, month, day } = calendarParts(deletionDeadline(requestedAt), timeZone);
  const monthName = monthNames[month - 1] ?? "";
  return `${day} ${monthName} ${year}`;
}
