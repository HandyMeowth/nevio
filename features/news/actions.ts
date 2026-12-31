"use server";

import { z } from "zod";
import { isCommunityId } from "@/features/taxes/communities";
import {
  confirmationQuery,
  isNewsletterCity,
  isNewsletterEdition,
  isNewsletterStartYear,
  newsletterSource,
  type NewsletterEdition,
} from "@/features/news/token";
import { citySegment, newsletterConfigured } from "@/lib/email/newsletter";
import { sendEmail } from "@/lib/email/send";
import { readCronSecret } from "@/lib/env/parse";
import { uiLocale } from "@/lib/i18n/locale";
import { cityNewsText, newsText } from "@/lib/i18n/news";
import { siteUrl } from "@/lib/site";

export type SubscribeState = { status: "idle" | "sent" | "invalid" | "consent" | "unavailable" | "failed" };

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  region: z.string().trim().refine((value) => value === "" || isCommunityId(value)),
  startYear: z.string().trim().refine((value) => value === "" || isNewsletterStartYear(value)),
});

const citySubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

function readEdition(form: FormData): NewsletterEdition | null {
  const raw = String(form.get("edition") ?? "fiscal").trim() || "fiscal";
  return isNewsletterEdition(raw) ? raw : null;
}

/**
 * Double opt-in: this only sends a signed confirmation link. The address reaches the newsletter
 * list when its owner clicks it. A filled hidden field means a bot: it gets the same answer and no email.
 */
export async function subscribeNewsletterAction(_previous: SubscribeState, form: FormData): Promise<SubscribeState> {
  const edition = readEdition(form);
  if (!edition) {
    return { status: "invalid" };
  }
  const cityEdition = isNewsletterCity(edition) ? edition : null;
  const locale = cityEdition ? "en" : uiLocale(String(form.get("locale") ?? "es"));
  if (String(form.get("website") ?? "") !== "") {
    return { status: "sent" };
  }
  const parsed = cityEdition
    ? citySubscribeSchema.safeParse({ email: form.get("email") })
    : subscribeSchema.safeParse({
        email: form.get("email"),
        region: String(form.get("region") ?? ""),
        startYear: String(form.get("startYear") ?? ""),
      });
  if (!parsed.success) {
    return { status: "invalid" };
  }
  if (form.get("consent") !== "yes") {
    return { status: "consent" };
  }
  const secret = readCronSecret(process.env);
  const configured = cityEdition ? Boolean(process.env.RESEND_API_KEY && citySegment(cityEdition)) : newsletterConfigured();
  if (!secret || !configured) {
    return { status: "unavailable" };
  }
  const regionRaw = cityEdition ? "" : String(form.get("region") ?? "");
  const startYearRaw = cityEdition ? "" : String(form.get("startYear") ?? "");
  const region = isCommunityId(regionRaw) ? regionRaw : null;
  const startYear = isNewsletterStartYear(startYearRaw) ? startYearRaw : null;
  const t = cityEdition ? cityNewsText[cityEdition] : newsText[locale];
  const link = `${siteUrl}/novedades/confirmar?${confirmationQuery(secret, parsed.data.email, locale, new Date(), { region, startYear, source: newsletterSource(String(form.get("source") ?? "")), edition }).toString()}`;
  const sent = await sendEmail({
    to: parsed.data.email,
    subject: t.confirmSubject,
    text: t.confirmText,
    action: { label: t.confirmAction, url: link },
    layout: { eyebrow: t.formTitle, title: t.confirmTitle, locale },
  });
  return { status: sent ? "sent" : "failed" };
}
