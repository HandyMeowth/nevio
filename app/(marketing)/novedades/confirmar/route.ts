import { NextResponse, type NextRequest } from "next/server";
import { previousNewsletterSubscriber, saveNewsletterSubscriber } from "@/features/news/subscribers";
import { readConfirmation } from "@/features/news/token";
import { addNewsletterContact, syncNewsletterSegment } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";

/** The confirmation link: a valid signature adds the address to its regional segment and to newsletter_subscribers. */
export async function GET(request: NextRequest) {
  const back = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin));
  const secret = readCronSecret(process.env);
  const confirmed = secret ? readConfirmation(secret, request.nextUrl.searchParams, new Date()) : null;
  if (!confirmed) {
    return back("/newsletter?suscripcion=caducada");
  }
  const previous = await previousNewsletterSubscriber(confirmed.email);
  if (previous === "error") {
    return back("/newsletter?suscripcion=error");
  }
  const listed = await addNewsletterContact(confirmed.email, confirmed.locale);
  const placed = listed && (await syncNewsletterSegment(confirmed.email, confirmed.locale, confirmed.region, previous === "missing" ? null : previous));
  const stored = placed && (await saveNewsletterSubscriber(confirmed));
  return back(stored ? `/newsletter/confirmada?l=${confirmed.locale}` : "/newsletter?suscripcion=error");
}
