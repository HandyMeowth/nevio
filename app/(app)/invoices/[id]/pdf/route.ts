import { attachmentHeader, isUuid } from "@/features/documents/files";
import { invoiceFileName, invoicePdfInput } from "@/features/invoices/document";
import { buildInvoicePdf } from "@/features/invoices/pdf";
import { InvoiceStoreError, readInvoice } from "@/features/invoices/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { getSessionContext } from "@/lib/auth/session";
import { uiLocale } from "@/lib/i18n/locale";

const privateHeaders = { "Cache-Control": "private, no-store" };

// The invoice as a PDF file, built on this server from the stored invoice.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const context = await getSessionContext();
  if (!context) {
    return new Response(null, { status: 401, headers: privateHeaders });
  }
  if (!isUuid(id)) {
    return new Response(null, { status: 404, headers: privateHeaders });
  }
  try {
    const [snapshot, invoice] = await Promise.all([readAccountSnapshot(context.supabase, context.user.id), readInvoice(context.supabase, context.user.id, id)]);
    if (!invoice) {
      return new Response(null, { status: 404, headers: privateHeaders });
    }
    const language = uiLocale(snapshot?.profile.preferredLanguage ?? "es");
    const original = invoice.rectifiesInvoiceId ? await readInvoice(context.supabase, context.user.id, invoice.rectifiesInvoiceId) : null;
    const bytes = await buildInvoicePdf(invoicePdfInput(invoice, original, language));
    return new Response(Buffer.from(bytes), {
      headers: {
        ...privateHeaders,
        "Content-Type": "application/pdf",
        "Content-Length": String(bytes.length),
        "Content-Disposition": attachmentHeader(invoiceFileName(invoice, language)),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof InvoiceStoreError || error instanceof ProfileStoreError) {
      return new Response(null, { status: 404, headers: privateHeaders });
    }
    throw error;
  }
}
