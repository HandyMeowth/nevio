import { daysUntil } from "@/features/taxes/calendar";

/**
 * The Renta campaign of each fiscal year, from the yearly Orden that sets it (usually published
 * in March). A date stays null until it is official: NEVIO sends nothing on a guessed date.
 */
export const rentaCampaigns: readonly { fiscalYear: number; opensOn: string | null; endsOn: string | null; source: string | null }[] = [
  { fiscalYear: 2026, opensOn: null, endsOn: null, source: null },
];

/** The closing reminder goes out this many days before the campaign ends. */
export const rentaClosingDays = 10;

export type RentaReminder = { kind: "opens" | "closing"; fiscalYear: number; dueOn: string; daysBefore: number; endsOn: string };

/** The Renta reminders to send on a given day: on the opening day, and ten days before the end. */
export function rentaRemindersDueOn(today: string, campaigns = rentaCampaigns): RentaReminder[] {
  const due: RentaReminder[] = [];
  for (const campaign of campaigns) {
    if (!campaign.opensOn || !campaign.endsOn) {
      continue;
    }
    if (today === campaign.opensOn) {
      due.push({ kind: "opens", fiscalYear: campaign.fiscalYear, dueOn: campaign.opensOn, daysBefore: 0, endsOn: campaign.endsOn });
    }
    if (daysUntil(today, campaign.endsOn) === rentaClosingDays) {
      due.push({ kind: "closing", fiscalYear: campaign.fiscalYear, dueOn: campaign.endsOn, daysBefore: rentaClosingDays, endsOn: campaign.endsOn });
    }
  }
  return due;
}
