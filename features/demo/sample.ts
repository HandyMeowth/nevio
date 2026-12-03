import type { ActivityRow } from "@/features/activity/monthly";
import type { BusinessInvoiceRow } from "@/features/finance/invoice-amounts";

export type DemoMovement = ActivityRow & BusinessInvoiceRow;

/** Invoiced each month of 2026, without VAT, in euros. An invented freelance designer. */
const invoicedByMonth = [2400, 2600, 1800, 3000, 2200, 2800, 2500, 1200, 3100, 2700, 2900, 2600] as const;

function date(month: number, day: number): string {
  return `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Invented movements for the public demo, up to the given day. Nothing here belongs to a real person.
 * The demo runs the real estimates on these rows, so its figures follow the same rules as the app.
 */
export function demoMovements(today: string): DemoMovement[] {
  const rows: DemoMovement[] = [];
  invoicedByMonth.forEach((invoiced, index) => {
    const month = index + 1;
    // Received from the client: the invoice with 21% VAT, less 15% income tax withheld.
    rows.push({ bookingDate: date(month, 5), amountMinor: invoiced * 106, currency: "EUR", category: "client_receipt", activityScope: "business", vatTreatment: "rate_21", withholdingPercent: 15 });
    rows.push({ bookingDate: date(month, 10), amountMinor: -6_050, currency: "EUR", category: "telecom_software", activityScope: "business", vatTreatment: "rate_21", withholdingPercent: null });
    rows.push({ bookingDate: date(month, 12), amountMinor: -18_150, currency: "EUR", category: "rent", activityScope: "business", vatTreatment: "rate_21", withholdingPercent: null });
    rows.push({ bookingDate: date(month, 28), amountMinor: -30_265, currency: "EUR", category: "social_contribution", activityScope: "business", vatTreatment: "no_vat", withholdingPercent: null });
    if (month === 4 || month === 7 || month === 10) {
      // A quarterly tax payment. It is not a business expense, so it stays out of the estimates.
      rows.push({ bookingDate: date(month, 20), amountMinor: -98_000, currency: "EUR", category: "tax_payment", activityScope: "unreviewed", vatTreatment: null, withholdingPercent: null });
    }
  });
  return rows.filter((row) => row.bookingDate <= today);
}

/** The day the demo is shown for: today while it is 2026, the last day of 2026 afterwards. */
export function demoDay(today: string): string {
  return today.startsWith("2026-") ? today : "2026-12-31";
}
