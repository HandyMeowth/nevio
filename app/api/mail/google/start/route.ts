import { randomBytes } from "node:crypto";
import { consentUrl, readMailConfig } from "@/features/mail/services/google";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

/** Sends the user to Google's consent screen. The state travels in a cookie only this route family reads. */
export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return Response.redirect(new URL(signInPath("/documents"), request.url), 303);
  }
  const config = readMailConfig();
  if (!config) {
    return Response.redirect(new URL("/documents?gmail=off", request.url), 303);
  }
  const state = randomBytes(24).toString("base64url");
  const headers = new Headers({ Location: consentUrl(config, state), "Cache-Control": "private, no-store" });
  headers.append("Set-Cookie", `nevio_mail=${state}; Path=/api/mail; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  return new Response(null, { status: 303, headers });
}
