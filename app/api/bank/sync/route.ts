import { z } from "zod";
import { BankingError, readBankingConfig } from "@/features/banking/enable-banking";
import { readConnections, syncConnection } from "@/features/banking/services/connections";
import { FinanceStoreError } from "@/features/finance/services/store";
import { getSessionContext } from "@/lib/auth/session";

function back(request: Request, params: Record<string, string>) {
  const target = new URL("/transactions/import", request.url);
  for (const [key, value] of Object.entries(params)) target.searchParams.set(key, value);
  return Response.redirect(target, 303);
}

/** Reads the new movements of one connected account now. */
export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return new Response(null, { status: 401, headers: { "Cache-Control": "private, no-store" } });
  }
  const config = readBankingConfig();
  const id = String((await request.formData()).get("connectionId") ?? "");
  const connection = z.string().uuid().safeParse(id).success ? (await readConnections(context.supabase, context.user.id))?.find((item) => item.id === id) : undefined;
  if (!config || !connection) {
    return back(request, { bank: "input" });
  }
  try {
    const result = await syncConnection(context.supabase, context.user.id, config, connection);
    return back(request, { bank: "done", added: String(result.added), known: String(result.known) });
  } catch (error) {
    if (error instanceof BankingError) {
      return back(request, { bank: error.code === "EXPIRED" ? "expired" : "bank" });
    }
    if (error instanceof FinanceStoreError) {
      return back(request, { bank: "bank" });
    }
    throw error;
  }
}
