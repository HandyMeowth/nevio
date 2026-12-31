import { NextResponse, type NextRequest } from "next/server";
import { saveCitySubscriber, saveNewsletterSubscriber } from "@/features/news/subscribers";
import { isNewsletterCity, readConfirmation } from "@/features/news/token";
import { addNewsletterContact, cityList, subscribeContactToTopic } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";

/** The confirmation link: a valid signature adds the address to its language segment, or to the city segment and topic, then to the matching table. */
export async function GET(request: NextRequest) {
  const back = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin));
  const secret = readCronSecret(process.env);
  const confirmed = secret ? readConfirmation(secret, request.nextUrl.searchParams, new Date()) : null;
  if (!confirmed) {
    return back("/newsletter?suscripcion=caducada");
  }
  if (isNewsletterCity(confirmed.edition)) {
    const list = cityList(confirmed.edition);
    const listed = list ? await addNewsletterContact(confirmed.email, "en", list.segment) : false;
    const subscribed = listed && list ? await subscribeContactToTopic(confirmed.email, list.topic) : false;
    const stored = subscribed && (await saveCitySubscriber(confirmed.email, confirmed.edition, confirmed.source));
    return back(stored ? `/newsletter/confirmada?l=en&edition=${confirmed.edition}` : "/newsletter?suscripcion=error");
  }
  const listed = await addNewsletterContact(confirmed.email, confirmed.locale);
  const stored = listed && (await saveNewsletterSubscriber(confirmed));
  return back(stored ? `/newsletter/confirmada?l=${confirmed.locale}&edition=fiscal` : "/newsletter?suscripcion=error");
}
