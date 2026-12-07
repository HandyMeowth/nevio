"use server";

import { z } from "zod";
import { confirmationQuery } from "@/features/news/token";
import { newsletterConfigured } from "@/lib/email/newsletter";
import { sendEmail } from "@/lib/email/send";
import { readCronSecret } from "@/lib/env/parse";
import { uiLocale } from "@/lib/i18n/locale";
import { newsText } from "@/lib/i18n/news";
import { siteUrl } from "@/lib/site";

export type SubscribeState = { status: "idle" | "sent" | "invalid" | "consent" | "unavailable" | "failed" };

const emailSchema = z.string().trim().toLowerCase().email().max(254);

/**
 * Double opt-in: this only sends a signed confirmation link. The address reaches the newsletter
 * list when its owner clicks it. A filled hidden field means a bot: it gets the same answer and no email.
 */
export async function subscribeNewsletterAction(_previous: SubscribeState, form: FormData): Promise<SubscribeState> {
  const locale = uiLocale(String(form.get("locale") ?? "es"));
  if (String(form.get("website") ?? "") !== "") {
    return { status: "sent" };
  }
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) {
    return { status: "invalid" };
  }
  if (form.get("consent") !== "yes") {
    return { status: "consent" };
  }
  const secret = readCronSecret(process.env);
  if (!secret || !newsletterConfigured()) {
    return { status: "unavailable" };
  }
  const t = newsText[locale];
  const link = `${siteUrl}/novedades/confirmar?${confirmationQuery(secret, email.data, locale, new Date()).toString()}`;
  const sent = await sendEmail({
    to: email.data,
    subject: t.confirmSubject,
    text: t.confirmText,
    action: { label: t.confirmAction, url: link },
    layout: { eyebrow: t.formTitle, title: t.confirmTitle, locale },
  });
  return { status: sent ? "sent" : "failed" };
}
