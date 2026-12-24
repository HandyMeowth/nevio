import { hasPlanAccess } from "@/features/billing/services/access";
import { FinanceStoreError, readBusinessInvoiceRows } from "@/features/finance/services/store";
import { readBookExpenses } from "@/features/finance/services/supplier-details";
import { invoiceFileName, invoicePdfInput } from "@/features/invoices/document";
import { buildInvoicePdf } from "@/features/invoices/pdf";
import { InvoiceStoreError, listInvoices } from "@/features/invoices/services/store";
import { issuedVatLines } from "@/features/invoices/tax-rows";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { isPersonalTaxId } from "@/features/taxes/aeat/file";
import { buildLibrosRegistro } from "@/features/taxes/aeat/libros-registro";
import { deadlinesForYear, todayIso } from "@/features/taxes/calendar";
import { buildDossier, dossierFileName } from "@/features/taxes/dossier";
import { modelo303Period, modelo303Quarters } from "@/features/taxes/modelo303";
import { modelo349Summary } from "@/features/taxes/modelo349";
import { yearOfModelo303 } from "@/features/taxes/modelo390";
import { getSessionContext } from "@/lib/auth/session";

const privateHeaders = { "Cache-Control": "private, no-store" };

type DossierError = "taxid" | "name" | "activity" | "read" | "plan";

function back(request: Request, error: DossierError) {
  const target = new URL("/taxes", request.url);
  target.searchParams.set("libros", error);
  target.hash = "libros-registro";
  return Response.redirect(target, 303);
}

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function validName(value: string, max: number): boolean {
  return value.length >= 2 && value.length <= max && /[A-Za-zÀ-ÿ]/.test(value);
}

/**
 * The quarter's dossier for the user's gestor: the record books, the Modelo 303 boxes, the Modelo 349
 * operators and the quarter's invoices, in one ZIP. The tax id and the name are used for the books
 * only: not stored, not logged.
 */
export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return new Response(null, { status: 401, headers: privateHeaders });
  }
  const form = await request.formData();
  const taxId = text(form, "aeatTaxId").toUpperCase().replace(/[\s-]/g, "");
  if (!isPersonalTaxId(taxId)) {
    return back(request, "taxid");
  }
  const surnames = text(form, "aeatSurnames");
  const firstName = text(form, "aeatFirstName");
  if (!validName(surnames, 60) || !validName(firstName, 20)) {
    return back(request, "name");
  }
  const activityType = text(form, "activityType");
  const iae = text(form, "iae").toUpperCase();
  const quarter = Number(text(form, "quarter"));
  if ((activityType !== "03" && activityType !== "05") || !/^[0-9A-Z]{1,4}$/.test(iae) || ![1, 2, 3, 4].includes(quarter)) {
    return back(request, "activity");
  }
  if (!(await hasPlanAccess(context.supabase, context.user))) {
    return back(request, "plan");
  }
  const q = quarter as 1 | 2 | 3 | 4;
  try {
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt || snapshot.profile.taxJurisdiction !== "ES") {
      return back(request, "read");
    }
    const year = 2026;
    const today = todayIso(new Date(), snapshot.profile.timezone);
    const annual = { from: `${year}-01-01`, to: `${year}-12-31` };
    const period = modelo303Period(q);
    const issued = await listInvoices(context.supabase, context.user.id);
    const expenses = await readBookExpenses(context.supabase, context.user.id, annual);

    const books = buildLibrosRegistro({
      year,
      quarter: q,
      taxId,
      surnames,
      firstName,
      activity: { type: activityType, iae: iae.padStart(4, "0") },
      invoices: issued.map((invoice) => ({
        series: invoice.series,
        number: invoice.number,
        issueDate: invoice.issueDate,
        rectifying: invoice.rectifiesInvoiceId !== null,
        client: { taxId: invoice.client.tax_id, legalName: invoice.client.legal_name, country: invoice.client.country },
        withholdingPercent: invoice.withholdingPercent,
        withholdingMinor: invoice.withholdingMinor,
        lines: invoice.lines,
      })),
      expenses,
    });

    // The same Modelo 303 as the Taxes screen: each quarter carries the credit the one before left.
    const paid = new Set(issued.flatMap((invoice) => (invoice.transactionId ? [invoice.transactionId] : [])));
    const issuedForTax = issued.map((invoice) => ({ issueDate: invoice.issueDate, withholdingMinor: invoice.withholdingMinor, lines: invoice.lines }));
    const rowsByQuarter = await Promise.all(modelo303Quarters.map((item) => readBusinessInvoiceRows(context.supabase, context.user.id, modelo303Period(item), paid)));
    const year303 = yearOfModelo303({
      calculatedOn: today,
      rowsOf: (item) => ({ rows: rowsByQuarter[item - 1], issued: issuedVatLines(issuedForTax, modelo303Period(item)) }),
    });

    const summary349 = modelo349Summary(
      issued.map((invoice) => ({
        issueDate: invoice.issueDate,
        client: { legalName: invoice.client.legal_name, taxId: invoice.client.tax_id, country: invoice.client.country ?? "ES" },
        lines: invoice.lines,
      })),
      period,
      expenses,
    );

    const byId = new Map(issued.map((invoice) => [invoice.id, invoice]));
    const quarterInvoices = issued.filter((invoice) => invoice.issueDate >= period.from && invoice.issueDate <= period.to);
    const invoices = await Promise.all(
      quarterInvoices.map(async (invoice) => ({
        fileName: invoiceFileName(invoice, "es"),
        bytes: await buildInvoicePdf(invoicePdfInput(invoice, invoice.rectifiesInvoiceId ? (byId.get(invoice.rectifiesInvoiceId) ?? null) : null, "es")),
      })),
    );

    const dueOn = deadlinesForYear(year, ["303"]).find((deadline) => deadline.period.quarter === q)?.dueOn ?? null;
    const zip = buildDossier({ year, quarter: q, generatedOn: today, books, estimate303: year303[q - 1], summary349, invoices, dueOn });
    const fileName = dossierFileName(year, q);
    return new Response(zip.buffer as ArrayBuffer, {
      headers: {
        ...privateHeaders,
        "Content-Type": "application/zip",
        "Content-Length": String(zip.length),
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof ProfileStoreError || error instanceof FinanceStoreError || error instanceof InvoiceStoreError) {
      return back(request, "read");
    }
    throw error;
  }
}
