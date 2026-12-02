import { attachmentHeader, isUuid } from "@/features/documents/files";
import { downloadDocument, DocumentStoreError } from "@/features/documents/services/store";
import { getSessionContext } from "@/lib/auth/session";

const privateHeaders = { "Cache-Control": "private, no-store" };

// The file passes through this server. No link to the storage service reaches the browser.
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
    const document = await downloadDocument(context.supabase, context.user.id, id);
    return new Response(document.file.stream(), {
      headers: {
        ...privateHeaders,
        "Content-Type": document.mimeType,
        "Content-Length": String(document.file.size),
        "Content-Disposition": attachmentHeader(document.fileName),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof DocumentStoreError) {
      return new Response(null, { status: 404, headers: privateHeaders });
    }
    throw error;
  }
}
