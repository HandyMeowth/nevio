import { isPersonalTaxId } from "@/features/taxes/aeat/file";
import { buildLibrosRegistro } from "@/features/taxes/aeat/libros-registro";
import { isShareToken } from "@/features/gestor/share-token";
import { demoShareToken, demoSharedData } from "@/features/gestor/demo-share";
import { todayIso } from "@/features/taxes/calendar";
import { readSharedData, ShareStoreError } from "@/features/gestor/services/shares";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function validName(value: string, max: number): boolean {
  return value.length >= 2 && value.length <= max && /[A-Za-zÀ-ÿ]/.test(value);
}

/** The record books of a shared account. The tax id and the name are used for this file only. */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const demo = token === demoShareToken;
  if (!demo && !isShareToken(token)) return new Response(null, { status: 404, headers: privateHeaders });
  const form = await request.formData();
  const taxId = text(form, "aeatTaxId").toUpperCase().replace(/[\s-]/g, "");
  const surnames = text(form, "aeatSurnames");
  const firstName = text(form, "aeatFirstName");
  const activityType = text(form, "activityType");
  const iae = text(form, "iae").toUpperCase();
  const quarter = Number(text(form, "quarter"));
  if (
    !isPersonalTaxId(taxId) ||
    !validName(surnames, 60) ||
    !validName(firstName, 20) ||
    (activityType !== "03" && activityType !== "05") ||
    !/^[0-9A-Z]{1,4}$/.test(iae) ||
    ![1, 2, 3, 4].includes(quarter)
  ) {
    return new Response("Revisa el NIF, el nombre, el tipo de actividad y el epígrafe.", { status: 400, headers: { ...privateHeaders, "Content-Type": "text/plain; charset=utf-8" } });
  }
  let data;
  try {
    data = demo ? demoSharedData(todayIso(new Date(), "Europe/Madrid")) : await readSharedData(token);
  } catch (error) {
    if (error instanceof ShareStoreError) return new Response(null, { status: 503, headers: privateHeaders });
    throw error;
  }
  if (!data) return new Response(null, { status: 404, headers: privateHeaders });
  const books = buildLibrosRegistro({
    year: 2026,
    quarter: quarter as 1 | 2 | 3 | 4,
    taxId,
    surnames,
    firstName,
    activity: { type: activityType, iae: iae.padStart(4, "0") },
    invoices: data.invoices,
    expenses: data.movements.filter((row) => row.amountMinor < 0),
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
}
