import { parseAmount } from "@/features/finance/csv/amount";
import { FinanceStoreError, readBusinessInvoiceRows } from "@/features/finance/services/store";
import { aeatFileBytes, buildModelo303File, isPersonalTaxId } from "@/features/taxes/aeat/file";
import { todayIso } from "@/features/taxes/calendar";
import { estimateModelo303, isModelo303Quarter, modelo303Period } from "@/features/taxes/modelo303";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { hasPlanAccess } from "@/features/billing/services/access";
import { getSessionContext } from "@/lib/auth/session";
import { legalOwner } from "@/lib/legal/owner";

const privateHeaders = { "Cache-Control": "private, no-store" };

type FileError = "taxid" | "name" | "input" | "read" | "plan";

function back(request: Request, quarter: string, credits: string, error: FileError) {
  const target = new URL("/taxes", request.url);
  if (/^[1-4]$/.test(quarter)) {
    target.searchParams.set("vatQuarter", quarter);
  }
  if (/^[\d.,]{1,20}$/.test(credits)) {
    target.searchParams.set("vatCredits", credits);
  }
  target.searchParams.set("aeat", error);
  target.hash = "aeat-file";
  return Response.redirect(target, 303);
}

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Builds the Modelo 303 file of a quarter for the signed-in user and sends it as a download.
 * The tax id and the name are used for this file only: they are not stored and not logged.
 */
export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return new Response(null, { status: 401, headers: privateHeaders });
  }
  const form = await request.formData();
  const quarterText = text(form, "quarter");
  const creditsText = text(form, "credits");
  const quarter = Number(quarterText);
  const credits = parseAmount(creditsText === "" ? "0" : creditsText);
  if (!isModelo303Quarter(quarter) || !credits.ok || credits.minor < 0) {
    return back(request, quarterText, creditsText, "input");
  }
  const taxId = text(form, "taxId").toUpperCase().replace(/[\s-]/g, "");
  if (!isPersonalTaxId(taxId)) {
    return back(request, quarterText, creditsText, "taxid");
  }
  const name = text(form, "name");
  if (name.length < 3 || name.length > 80 || !/[A-Za-zÀ-ÿ]/.test(name)) {
    return back(request, quarterText, creditsText, "name");
  }

  // The AEAT file is part of the paid plan. The estimate on the page stays free.
  if (!(await hasPlanAccess(context.supabase, context.user))) {
    return back(request, quarterText, creditsText, "plan");
  }
  try {
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt || snapshot.profile.taxJurisdiction !== "ES") {
      return back(request, quarterText, creditsText, "input");
    }
    const rows = await readBusinessInvoiceRows(context.supabase, context.user.id, modelo303Period(quarter));
    const result = estimateModelo303({
      year: 2026,
      quarter,
      rows,
      earlierCreditsMinor: credits.minor,
      calculatedOn: todayIso(new Date(), snapshot.profile.timezone),
    });
    if (!result.ok) {
      return back(request, quarterText, creditsText, "input");
    }
    const content = buildModelo303File({
      year: 2026,
      quarter,
      taxId,
      name,
      boxes: result.estimate.boxes,
      noActivity: result.estimate.counts.used === 0,
      developer: { version: "0001", taxId: legalOwner.taxId.replace(/^ES/, "") },
    });
    const bytes = aeatFileBytes(content);
    return new Response(bytes.buffer as ArrayBuffer, {
      headers: {
        ...privateHeaders,
        "Content-Type": "text/plain; charset=iso-8859-1",
        "Content-Length": String(bytes.length),
        "Content-Disposition": `attachment; filename="NEVIO-303-2026-${quarter}T.txt"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof FinanceStoreError || error instanceof ProfileStoreError) {
      return back(request, quarterText, creditsText, "read");
    }
    throw error;
  }
}
