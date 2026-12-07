import { isPersonalTaxId } from "@/features/taxes/aeat/file";
import { buildLibrosRegistro, type BookInvoice } from "@/features/taxes/aeat/libros-registro";
import { FinanceStoreError } from "@/features/finance/services/store";
import { readBookExpenses } from "@/features/finance/services/supplier-details";
import { InvoiceStoreError, listInvoices } from "@/features/invoices/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { hasPlanAccess } from "@/features/billing/services/access";
import { getSessionContext } from "@/lib/auth/session";

const privateHeaders = { "Cache-Control": "private, no-store" };

type BooksError = "taxid" | "name" | "activity" | "read" | "plan";

function back(request: Request, error: BooksError) {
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
 * The AEAT record books, joint for VAT and income tax, from 1 January to the end of the chosen
 * quarter. The tax id, the name and the activity are used for this file only: not stored, not logged.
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
  try {
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt || snapshot.profile.taxJurisdiction !== "ES") {
      return back(request, "read");
    }
    // NEVIO covers the 2026 tax year.
    const year = 2026;
    const invoices: BookInvoice[] = (await listInvoices(context.supabase, context.user.id)).map((invoice) => ({
      series: invoice.series,
      number: invoice.number,
      issueDate: invoice.issueDate,
      rectifying: invoice.rectifiesInvoiceId !== null,
      client: { taxId: invoice.client.tax_id, legalName: invoice.client.legal_name, country: invoice.client.country },
      withholdingPercent: invoice.withholdingPercent,
      withholdingMinor: invoice.withholdingMinor,
      lines: invoice.lines,
    }));
    const expenses = await readBookExpenses(context.supabase, context.user.id, { from: `${year}-01-01`, to: `${year}-12-31` });
    const books = buildLibrosRegistro({
      year,
      quarter: quarter as 1 | 2 | 3 | 4,
      taxId,
      surnames,
      firstName,
      activity: { type: activityType, iae: iae.padStart(4, "0") },
      invoices,
      expenses,
    });
    const asciiName = books.fileName.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/"/g, "");
    return new Response(books.bytes.buffer as ArrayBuffer, {
      headers: {
        ...privateHeaders,
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Length": String(books.bytes.length),
        "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(books.fileName)}`,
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
