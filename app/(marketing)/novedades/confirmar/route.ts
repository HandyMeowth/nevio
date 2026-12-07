import { NextResponse, type NextRequest } from "next/server";
import { readConfirmation } from "@/features/news/token";
import { addNewsletterContact } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";

/** The confirmation link of the newsletter: a valid signature adds the address, then back to the news page. */
export async function GET(request: NextRequest) {
  const back = (result: string) => NextResponse.redirect(new URL(`/novedades?suscripcion=${result}#newsletter`, request.nextUrl.origin));
  const secret = readCronSecret(process.env);
  const confirmed = secret ? readConfirmation(secret, request.nextUrl.searchParams, new Date()) : null;
  if (!confirmed) {
    return back("caducada");
  }
  return back((await addNewsletterContact(confirmed.email, confirmed.locale)) ? "ok" : "error");
}
