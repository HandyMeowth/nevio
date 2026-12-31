import { addCalendarDays, isIsoDate } from "@/features/taxes/rules/dates";

/** Google Calendar template link for a dated card. All day when `when` is a calendar date. */
export function googleCalendarUrl(input: { title: string; when: string; where: string; details: string }): string | null {
  const day = input.when.slice(0, 10);
  if (!isIsoDate(day)) {
    return null;
  }
  const dates = `${day.replace(/-/g, "")}/${addCalendarDays(day, 1).replace(/-/g, "")}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates,
    details: input.details,
    location: input.where,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
