import { aeatFileBytes, buildModelo130File, isPersonalTaxId } from "@/features/taxes/aeat/file";
import { todayIso } from "@/features/taxes/calendar";
import { estimateFromForm } from "@/features/taxes/modelo130-form";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { hasPlanAccess } from "@/features/billing/services/access";
import { getSessionContext } from "@/lib/auth/session";
import { legalOwner } from "@/lib/legal/owner";

const privateHeaders = { "Cache-Control": "private, no-store" };

type FileError = "taxid" | "name" | "input" | "read" | "plan";

function back(request: Request, error: FileError) {
  const target = new URL("/taxes", request.url);
  target.searchParams.set("aeat130", error);
  target.hash = "modelo-130";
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
 * Builds the Modelo 130 file from the figures of the form, recalculated here by the same engine
 * as the estimate. The tax id and the name are used for this file only: not stored, not logged.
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
  // The AEAT file is part of the paid plan. The estimate on the page stays free.
  if (!(await hasPlanAccess(context.supabase, context.user))) {
    return back(request, "plan");
  }
  try {
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt || snapshot.profile.taxJurisdiction !== "ES") {
      return back(request, "input");
    }
    const outcome = estimateFromForm(form, todayIso(new Date(), snapshot.profile.timezone));
    if (!outcome.ok) {
      return back(request, "input");
    }
    const bytes = aeatFileBytes(
      buildModelo130File({
        year: 2026,
        quarter: 4,
        taxId,
        surnames,
        firstName,
        boxes: outcome.estimate.boxes,
        developer: { version: "0001", taxId: legalOwner.taxId.replace(/^ES/, "") },
      }),
    );
    return new Response(bytes.buffer as ArrayBuffer, {
      headers: {
        ...privateHeaders,
        "Content-Type": "text/plain; charset=iso-8859-1",
        "Content-Length": String(bytes.length),
        "Content-Disposition": 'attachment; filename="NEVIO-130-2026-4T.txt"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return back(request, "read");
    }
    throw error;
  }
}
