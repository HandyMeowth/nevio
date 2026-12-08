import { neutralizeCsvCell } from "@/features/finance/export-format";
import { minorToDecimal } from "@/features/finance/money";
import { isShareToken } from "@/features/gestor/share-token";
import { demoShareToken, demoSharedData } from "@/features/gestor/demo-share";
import { todayIso } from "@/features/taxes/calendar";
import { readSharedData, ShareStoreError } from "@/features/gestor/services/shares";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

function cell(value: string, amount = false): string {
  const text = neutralizeCsvCell(value, amount);
  return /[";\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** The 2026 business movements of a shared account, as a semicolon CSV for a Spanish spreadsheet. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const demo = token === demoShareToken;
  if (!demo && !isShareToken(token)) return new Response(null, { status: 404, headers: privateHeaders });
  let data;
  try {
    data = demo ? demoSharedData(todayIso(new Date(), "Europe/Madrid")) : await readSharedData(token);
  } catch (error) {
    if (error instanceof ShareStoreError) return new Response(null, { status: 503, headers: privateHeaders });
    throw error;
  }
  if (!data) return new Response(null, { status: 404, headers: privateHeaders });
  const header = ["fecha", "concepto", "importe", "moneda", "categoria", "iva", "retencion", "nif_proveedor", "factura_proveedor"].join(";");
  const lines = data.movements.map((row) =>
    [
      cell(row.bookingDate),
      cell(row.description),
      cell((minorToDecimal(row.amountMinor) ?? "").replace(".", ","), true),
      cell(row.currency),
      cell(row.category),
      cell(row.vatTreatment ?? ""),
      cell(row.withholdingPercent === null ? "" : String(row.withholdingPercent)),
      cell(row.supplierTaxId ?? ""),
      cell(row.supplierInvoiceNumber ?? ""),
    ].join(";"),
  );
  const body = `﻿${[header, ...lines].join("\r\n")}`;
  return new Response(body, {
    headers: {
      ...privateHeaders,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="movimientos-actividad-2026.csv"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
