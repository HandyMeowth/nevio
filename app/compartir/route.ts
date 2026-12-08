import { NextResponse, type NextRequest } from "next/server";
import { checkUpload, maxDocumentBytes } from "@/features/documents/files";
import { createDocument, DocumentStoreError } from "@/features/documents/services/store";
import type { ShareError } from "@/features/mobile/photo";
import { readAccountSnapshot } from "@/features/profile/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

// A file shared to the installed app from another app (Android). It lands in Documents.
// The session cookie is SameSite=Lax, so a form posted from another site arrives signed out.

function back(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.url), 303);
}

function failed(request: NextRequest, reason: ShareError) {
  return back(request, `/documents?compartido=${reason}`);
}

export async function GET(request: NextRequest) {
  return back(request, "/documents");
}

export async function POST(request: NextRequest) {
  const context = await getSessionContext();
  if (!context) {
    return back(request, signInPath("/documents"));
  }
  const snapshot = await readAccountSnapshot(context.supabase, context.user.id).catch(() => null);
  if (!snapshot?.profile.onboardingCompletedAt) {
    return back(request, "/onboarding");
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return failed(request, "no-file");
  }
  const file = form.getAll("file").find((entry): entry is File => entry instanceof File && entry.size > 0);
  if (!file) {
    return failed(request, "no-file");
  }
  if (file.size > maxDocumentBytes) {
    return failed(request, "too-large");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const checked = checkUpload({ name: file.name, bytes });
  if (!checked.ok) {
    return failed(request, checked.reason === "too-large" ? "too-large" : checked.reason === "type" ? "type" : "no-file");
  }
  try {
    const id = await createDocument(context.supabase, context.user.id, { fileName: checked.fileName, mimeType: checked.mimeType, bytes, transactionId: null });
    return back(request, `/documents#document-${id}`);
  } catch (error) {
    if (error instanceof DocumentStoreError) {
      return failed(request, "save");
    }
    throw error;
  }
}
