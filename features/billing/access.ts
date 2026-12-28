/**
 * What the NEVIO plan pays for. Everything else is in the free plan.
 * The list is short on purpose: each entry is checked on the server, where the work is done.
 */
export const paidFeatures = ["aeat-file", "document-reading", "copilot", "invoice-email", "mail-invoice-attach"] as const;

export type PaidFeature = (typeof paidFeatures)[number];

/**
 * Email addresses that get the plan without paying: the owner and invited testers.
 * Read from PAID_PLAN_FREE_EMAILS, separated by commas. Compared without case.
 */
export function freeAccessEmails(value: string | undefined): Set<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter((email) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)),
  );
}
