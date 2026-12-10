import { connectMailbox, readMailConfig } from "@/features/mail/services/google";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

function back(request: Request, result: string) {
  const headers = new Headers({ Location: new URL(`/documents?gmail=${result}#missing-invoices-title`, request.url).toString(), "Cache-Control": "private, no-store" });
  headers.append("Set-Cookie", "nevio_mail=; Path=/api/mail; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  return new Response(null, { status: 303, headers });
}

/** Google sends the user back here with a code. NEVIO keeps read access, sealed, and nothing else. */
export async function GET(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return Response.redirect(new URL(signInPath("/documents"), request.url), 303);
  }
  const config = readMailConfig();
  if (!config) return back(request, "off");
  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  const cookie = (request.headers.get("cookie") ?? "").split(/;\s*/).find((item) => item.startsWith("nevio_mail="))?.slice("nevio_mail=".length) ?? "";
  if (url.searchParams.get("error") || !code || !/^[A-Za-z0-9_-]{32}$/.test(cookie) || url.searchParams.get("state") !== cookie) {
    return back(request, "cancelled");
  }
  return back(request, (await connectMailbox(context.supabase, context.user.id, config, code)) ? "connected" : "failed");
}
