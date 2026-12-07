import { z } from "zod";
import { closeBankSession, readBankingConfig } from "@/features/banking/enable-banking";
import { deleteConnection } from "@/features/banking/services/connections";
import { getSessionContext } from "@/lib/auth/session";

/** Forgets a bank connection and ends its consent. The movements already imported stay. */
export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return new Response(null, { status: 401, headers: { "Cache-Control": "private, no-store" } });
  }
  const id = String((await request.formData()).get("connectionId") ?? "");
  const target = new URL("/transactions/import", request.url);
  if (z.string().uuid().safeParse(id).success) {
    const removed = await deleteConnection(context.supabase, context.user.id, id);
    const config = readBankingConfig();
    if (removed && config) {
      await closeBankSession(config, removed.sessionId);
    }
    target.searchParams.set("bank", removed ? "disconnected" : "input");
  }
  return Response.redirect(target, 303);
}
