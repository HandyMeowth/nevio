import { daysUntil, type FilingDeadline } from "@/features/taxes/calendar";
import type { FilingModel } from "@/features/taxes/rules/es/filing-deadlines";

/** A reminder goes out this many days before a deadline. */
export const reminderDays = [15, 3] as const;

export type DueReminder = {
  dueOn: string;
  daysBefore: number;
  fiscalYear: number;
  quarter: 1 | 2 | 3 | 4;
  /** The returns due that day for that quarter, in numeric order. */
  models: FilingModel[];
};

/**
 * The reminders to send on a given day: one per deadline date and quarter that is exactly
 * 15 or 3 days away. The dates come from the reviewed filing calendar, nothing is guessed.
 */
export function remindersDueOn(today: string, deadlines: readonly FilingDeadline[]): DueReminder[] {
  const found = new Map<string, DueReminder>();
  for (const deadline of deadlines) {
    const daysBefore = daysUntil(today, deadline.dueOn);
    if (!(reminderDays as readonly number[]).includes(daysBefore)) {
      continue;
    }
    const key = `${deadline.dueOn}:${deadline.period.fiscalYear}:${deadline.period.quarter}`;
    const reminder = found.get(key) ?? { dueOn: deadline.dueOn, daysBefore, fiscalYear: deadline.period.fiscalYear, quarter: deadline.period.quarter, models: [] };
    if (!reminder.models.includes(deadline.model)) {
      reminder.models.push(deadline.model);
      reminder.models.sort();
    }
    found.set(key, reminder);
  }
  return [...found.values()].sort((a, b) => a.dueOn.localeCompare(b.dueOn));
}
