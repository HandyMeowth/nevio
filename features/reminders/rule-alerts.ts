import { ruleChanges, type RuleChange } from "@/features/taxes/rules/changes";
import { addCalendarDays } from "@/features/taxes/rules/dates";

/** A change is announced for this long after it was published, and never before the user asked. */
export const ruleAlertWindowDays = 60;

/**
 * The changes to tell one user about today: published since they turned alerts on,
 * recent enough, and not already sent to them. Newest first, as on the public page.
 */
export function ruleAlertsDue(input: { today: string; alertsOnSince: string; alreadySent: readonly string[] }): RuleChange[] {
  const since = input.alertsOnSince.slice(0, 10);
  const oldest = addCalendarDays(input.today, -ruleAlertWindowDays);
  const sent = new Set(input.alreadySent);
  return ruleChanges().filter(
    (change) => change.date >= since && change.date >= oldest && change.date <= input.today && !sent.has(change.id),
  );
}
