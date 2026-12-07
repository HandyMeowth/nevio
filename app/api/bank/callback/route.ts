import { BankingError, createBankSession, readBankTransactions, readBankingConfig } from "@/features/banking/enable-banking";
import { movementsToRows } from "@/features/banking/mapping";
import { saveConnection } from "@/features/banking/services/connections";
import { FinanceStoreError, importAccountCsv, listBankAccounts } from "@/features/finance/services/store";
import { getSessionContext } from "@/lib/auth/session";
import { signInPath } from "@/lib/auth/paths";

const cookieName = "nevio_bank";

function back(request: Request, params: Record<string, string>) {
  const target = new URL("/transactions/import", request.url);
  for (const [key, value] of Object.entries(params)) target.searchParams.set(key, value);
  const headers = new Headers({ Location: target.toString(), "Cache-Control": "private, no-store" });
  headers.append("Set-Cookie", `${cookieName}=; Path=/api/bank; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  return new Response(null, { status: 303, headers });
}

function readCookie(request: Request): { state: string; accountId: string } | null {
  const raw = request.headers.get("cookie") ?? "";
  const value = raw.split(/;\s*/).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) ?? "";
  const match = /^([A-Za-z0-9_-]{32})\.([0-9a-f-]{36})$/.exec(value);
  return match ? { state: match[1], accountId: match[2] } : null;
}

/** The bank sends the user back here. NEVIO reads the last 89 days of the chosen account and imports them. */
export async function GET(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return Response.redirect(new URL(signInPath("/transactions/import"), request.url), 303);
  }
  const config = readBankingConfig();
  if (!config) {
    return back(request, { bank: "off" });
  }
  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  const saved = readCookie(request);
  if (url.searchParams.get("error") || !code || !saved || url.searchParams.get("state") !== saved.state) {
    return back(request, { bank: "cancelled" });
  }
  try {
    const nevioAccount = (await listBankAccounts(context.supabase, context.user.id)).find((account) => account.id === saved.accountId);
    if (!nevioAccount) {
      return back(request, { bank: "input" });
    }
    const session = await createBankSession(config, code);
    const candidates = session.accounts.filter((account) => account.uid && account.currency === nevioAccount.currency);
    const byIban = nevioAccount.ibanLast4 ? candidates.find((account) => account.account_id?.iban?.endsWith(nevioAccount.ibanLast4 ?? "")) : undefined;
    const chosen = byIban ?? candidates.find((account) => account.cash_account_type === "CACC") ?? candidates[0];
    if (!chosen?.uid) {
      return back(request, { bank: "noaccount" });
    }
    const dateFrom = new Date(Date.now() - 89 * 86_400_000).toISOString().slice(0, 10);
    const movements = await readBankTransactions(config, chosen.uid, dateFrom);
    const rows = movementsToRows(nevioAccount.id, nevioAccount.currency, movements);
    const summary = await importAccountCsv(context.supabase, {
      userId: context.user.id,
      accountId: nevioAccount.id,
      fileName: `Banco ${new Date().toISOString().slice(0, 10)}`,
      mapping: null,
      accepted: rows.accepted,
      rejected: [],
    });
    // Kept so the next imports need no new consent. Without the table, the import above still stands.
    await saveConnection(context.supabase, context.user.id, {
      accountId: nevioAccount.id,
      bankName: session.aspsp?.name ?? "Banco",
      sessionId: session.session_id,
      accountUid: chosen.uid,
      validUntil: session.access?.valid_until ?? new Date(Date.now() + 89 * 86_400_000).toISOString(),
    });
    return back(request, { bank: "done", added: String(summary.importedCount), known: String(summary.duplicateCount) });
  } catch (error) {
    if (error instanceof BankingError || error instanceof FinanceStoreError) {
      return back(request, { bank: "bank" });
    }
    throw error;
  }
}
