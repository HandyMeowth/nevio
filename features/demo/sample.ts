import type { ActivityRow } from "@/features/activity/monthly";
import type { BusinessInvoiceRow } from "@/features/finance/invoice-amounts";

export type DemoMovement = ActivityRow & BusinessInvoiceRow & { description: string };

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
    rows.push({ bookingDate: date(month, 5), description: "Transferencia Estudio Marina SL", amountMinor: invoiced * 106, currency: "EUR", category: "client_receipt", activityScope: "business", vatTreatment: "rate_21", withholdingPercent: 15 });
    rows.push({ bookingDate: date(month, 10), description: "Adobe Creative Cloud", amountMinor: -6_050, currency: "EUR", category: "telecom_software", activityScope: "business", vatTreatment: "rate_21", withholdingPercent: null });
    rows.push({ bookingDate: date(month, 12), description: "Alquiler despacho", amountMinor: -18_150, currency: "EUR", category: "rent", activityScope: "business", vatTreatment: "rate_21", withholdingPercent: null });
    rows.push({ bookingDate: date(month, 28), description: "Cuota de autónomos, TGSS", amountMinor: -30_265, currency: "EUR", category: "social_contribution", activityScope: "business", vatTreatment: "no_vat", withholdingPercent: null });
    if (month === 4 || month === 7 || month === 10) {
      // A quarterly tax payment. It is not a business expense, so it stays out of the estimates.
      rows.push({ bookingDate: date(month, 20), description: "AEAT Modelo 303", amountMinor: -98_000, currency: "EUR", category: "tax_payment", activityScope: "unreviewed", vatTreatment: null, withholdingPercent: null });
    }
  });
  // Fresh from the bank in the shown month: not sorted yet, so the demo shows NEVIO's proposals.
  const month = today.startsWith("2026-") ? Number(today.slice(5, 7)) : 12;
  rows.push({ bookingDate: date(month, 1), description: "OPENAI *CHATGPT SUBSCR", amountMinor: -2_000, currency: "EUR", category: "uncategorized", activityScope: "unreviewed", vatTreatment: null, withholdingPercent: null });
  rows.push({ bookingDate: date(month, 2), description: "Mercadona Clot", amountMinor: -6_430, currency: "EUR", category: "groceries", activityScope: "unreviewed", vatTreatment: null, withholdingPercent: null });
  rows.push({ bookingDate: date(month, 3), description: "ADOBE CREATIVE CLOUD 12/26", amountMinor: -6_050, currency: "EUR", category: "uncategorized", activityScope: "unreviewed", vatTreatment: null, withholdingPercent: null });
  return rows.filter((row) => row.bookingDate <= today);
}

/** The day the demo is shown for: today while it is 2026, the last day of 2026 afterwards. */
export function demoDay(today: string): string {
  return today.startsWith("2026-") ? today : "2026-12-31";
}

/** The quarter of 2026 a demo page shows, and its rows. */
export function demoQuarterRows(today: string): DemoMovement[] {
  const day = demoDay(today);
  const quarter = Number(day.slice(5, 7)) <= 3 ? 1 : Number(day.slice(5, 7)) <= 6 ? 2 : Number(day.slice(5, 7)) <= 9 ? 3 : 4;
  const from = `2026-${String((quarter - 1) * 3 + 1).padStart(2, "0")}-01`;
  return demoMovements(day).filter((row) => row.bookingDate >= from);
}

/**
 * Movements grouped by category, as the store returns them.
 * businessOnly keeps the activity rows, for the business totals of the Taxes screen;
 * without it every movement counts, as the financial position of the overview does.
 */
export function demoCategoryLines(
  rows: readonly DemoMovement[],
  options: { businessOnly?: boolean } = {},
): { category: string; currency: string; total: string; movements: number }[] {
  const byCategory = new Map<string, { minor: number; movements: number }>();
  for (const row of rows) {
    if (row.currency !== "EUR" || (options.businessOnly && row.activityScope !== "business")) {
      continue;
    }
    const seen = byCategory.get(row.category) ?? { minor: 0, movements: 0 };
    byCategory.set(row.category, { minor: seen.minor + row.amountMinor, movements: seen.movements + 1 });
  }
  return Array.from(byCategory.entries()).map(([category, seen]) => ({
    category,
    currency: "EUR",
    total: (seen.minor / 100).toFixed(2),
    movements: seen.movements,
  }));
}

export type DemoInvoice = {
  number: string;
  issuedOn: string;
  client: string;
  baseMinor: number;
  vatMinor: number;
  withholdingMinor: number;
  totalMinor: number;
  paidOn: string | null;
};

/** Three invented invoices of the current quarter, in the order the panel lists them. */
export function demoInvoices(today: string): DemoInvoice[] {
  const day = demoDay(today);
  const month = Number(day.slice(5, 7));
  const quarter = month <= 3 ? 1 : month <= 6 ? 2 : month <= 9 ? 3 : 4;
  const first = (quarter - 1) * 3 + 1;
  const plan = [
    { client: "Estudio Marina SL", baseMinor: 240_000, withholding: true, dayOfMonth: "04", paidDay: "18" },
    { client: "Taller Gràcia SCP", baseMinor: 96_000, withholding: true, dayOfMonth: "12", paidDay: "26" },
    { client: "Nordic Studio AB", baseMinor: 150_000, withholding: false, dayOfMonth: "21", paidDay: null },
  ];
  /** A date in the quarter that is never later than the demo day. */
  const dateInQuarter = (monthOfYear: number, dayOfMonth: string): string | null => {
    for (let candidateMonth = Math.min(monthOfYear, month); candidateMonth >= first; candidateMonth -= 1) {
      const candidate = `2026-${String(candidateMonth).padStart(2, "0")}-${dayOfMonth}`;
      if (candidate <= day) {
        return candidate;
      }
    }
    return null;
  };
  return plan.flatMap((item, index) => {
    const issuedOn = dateInQuarter(first + index, item.dayOfMonth);
    if (!issuedOn) {
      return [];
    }
    const vatMinor = Math.round(item.baseMinor * 0.21);
    const withholdingMinor = item.withholding ? Math.round(item.baseMinor * 0.15) : 0;
    const paidCandidate = item.paidDay ? `${issuedOn.slice(0, 8)}${item.paidDay}` : null;
    return [
      {
        number: `2026-${String(index + 1 + (quarter - 1) * 3).padStart(3, "0")}`,
        issuedOn,
        client: item.client,
        baseMinor: item.baseMinor,
        vatMinor,
        withholdingMinor,
        totalMinor: item.baseMinor + vatMinor - withholdingMinor,
        paidOn: paidCandidate && paidCandidate <= day ? paidCandidate : null,
      },
    ];
  });
}

/**
 * The invented account the demo shows. It is only passed to display components:
 * no session, no row in the database, and nothing here is ever written.
 */
export function demoSnapshot(language: "en" | "es"): {
  profile: {
    id: string;
    displayName: string;
    preferredLanguage: "en" | "es" | "fr";
    countryOfResidence: string;
    taxJurisdiction: string;
    currency: string;
    timezone: string;
    onboardingCompletedAt: string;
    deletionRequestedAt: null;
  };
  employment: null;
  business: {
    id: string;
    userId: string;
    jurisdictionCode: string;
    businessName: string;
    activityDescription: string;
    registrationStatus: "registered";
    registrationStartDate: string;
    vatRegistered: true;
    taxRegime: "direct";
    vatRegime: "general";
    currency: string;
    isCurrent: true;
  };
} {
  return {
    profile: {
      id: "demo",
      displayName: "Ana",
      preferredLanguage: language,
      countryOfResidence: "ES",
      taxJurisdiction: "ES",
      currency: "EUR",
      timezone: "Europe/Madrid",
      onboardingCompletedAt: "2026-01-15T09:00:00.000Z",
      deletionRequestedAt: null,
    },
    employment: null,
    business: {
      id: "demo-business",
      userId: "demo",
      jurisdictionCode: "ES",
      businessName: "Ana Ruiz, diseño",
      activityDescription: "Diseño gráfico y dirección de arte",
      registrationStatus: "registered",
      registrationStartDate: "2026-01-15",
      vatRegistered: true,
      taxRegime: "direct",
      vatRegime: "general",
      currency: "EUR",
      isCurrent: true,
    },
  };
}
