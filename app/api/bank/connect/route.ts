import { randomBytes } from "node:crypto";
import { z } from "zod";
import { BankingError, readBankingConfig, startBankAuthorization } from "@/features/banking/enable-banking";
import { getSessionContext } from "@/lib/auth/session";
import { siteUrl } from "@/lib/site";

const privateHeaders = { "Cache-Control": "private, no-store" };

const bankCookie = "nevio_bank";

function back(request: Request, outcome: string) {
  const target = new URL("/transactions/import", request.url);
  target.searchParams.set("bank", outcome);
  return Response.redirect(target, 303);
}

/** Sends the user to their bank's own page to consent. NEVIO keeps a one-time state to match the return. */
export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return new Response(null, { status: 401, headers: privateHeaders });
  }
  const config = readBankingConfig();
  if (!config) {
    return back(request, "off");
  }
  const form = await request.formData();
  const accountId = String(form.get("accountId") ?? "");
  const bank = String(form.get("bank") ?? "").trim();
  if (!z.string().uuid().safeParse(accountId).success || bank.length < 2 || bank.length > 120) {
    return back(request, "input");
  }
  const state = randomBytes(24).toString("base64url");
  const validUntil = new Date(Date.now() + 89 * 86_400_000).toISOString();
  try {
    const url = await startBankAuthorization(config, {
      bank,
      state,
      redirectUrl: `${siteUrl}/api/bank/callback`,
      validUntil,
      language: String(form.get("language") ?? "es") === "en" ? "en" : "es",
    });
    const response = Response.redirect(url, 303);
    const headers = new Headers(response.headers);
    headers.append("Set-Cookie", `${bankCookie}=${state}.${accountId}; Path=/api/bank; HttpOnly; Secure; SameSite=Lax; Max-Age=900`);
    headers.set("Cache-Control", "private, no-store");
    return new Response(null, { status: 303, headers });
  } catch (error) {
    if (error instanceof BankingError) {
      return back(request, "bank");
    }
    throw error;
  }
}
