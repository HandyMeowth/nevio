"use server";

import { z } from "zod";
import { subscribeNewsletterAction } from "@/features/news/actions";
import { isNewsletterCity, newsletterSource, type NewsletterCity } from "@/features/news/token";
import { isIsoDate } from "@/features/profile/values";
import { sendEmail } from "@/lib/email/send";
import { legalOwner } from "@/lib/legal/owner";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type SubmitEventState = { status: "idle" | "sent" | "invalid" | "failed" };

const submitSchema = z.object({
  city: z.string().refine(isNewsletterCity),
  eventName: z.string().trim().min(1).max(120),
  eventDay: z.string().trim().refine(isIsoDate),
  place: z.string().trim().min(1).max(120),
  url: z
    .string()
    .trim()
    .min(8)
    .max(500)
    .refine((value) => {
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }),
  email: z.string().trim().toLowerCase().email().max(254),
  note: z.string().trim().max(300),
});

function cityName(city: NewsletterCity): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

function notificationText(input: {
  city: NewsletterCity;
  eventName: string;
  eventDay: string;
  place: string;
  url: string;
  email: string;
  note: string;
  source: string;
}): string {
  return [
    `City: ${cityName(input.city)}`,
    `Event name: ${input.eventName}`,
    `Date: ${input.eventDay}`,
    `Place: ${input.place}`,
    `Link: ${input.url}`,
    `Your email: ${input.email}`,
    `Note: ${input.note || "(none)"}`,
    `Source: ${input.source}`,
  ].join("\n");
}

/**
 * Saves one event submission, then emails the legal owner.
 * A filled hidden field means a bot: it gets the same answer and nothing is saved.
 * Checking the box starts the city double opt-in. It does not subscribe the address.
 */
export async function submitCityEventAction(_previous: SubmitEventState, form: FormData): Promise<SubmitEventState> {
  if (String(form.get("website") ?? "") !== "") {
    return { status: "sent" };
  }
  const parsed = submitSchema.safeParse({
    city: String(form.get("city") ?? ""),
    eventName: String(form.get("eventName") ?? ""),
    eventDay: String(form.get("eventDay") ?? ""),
    place: String(form.get("place") ?? ""),
    url: String(form.get("url") ?? ""),
    email: String(form.get("email") ?? ""),
    note: String(form.get("note") ?? ""),
  });
  if (!parsed.success || !isNewsletterCity(parsed.data.city)) {
    return { status: "invalid" };
  }
  const city = parsed.data.city;
  const source = newsletterSource(String(form.get("source") ?? ""));
  try {
    const inserted = await createSupabaseAdminClient().from("city_event_submissions").insert({
      city,
      event_name: parsed.data.eventName,
      event_day: parsed.data.eventDay,
      place: parsed.data.place,
      url: parsed.data.url,
      organiser_email: parsed.data.email,
      note: parsed.data.note,
      source,
    });
    if (inserted.error) {
      return { status: "failed" };
    }
  } catch {
    return { status: "failed" };
  }
  const mailed = await sendEmail({
    to: legalOwner.email,
    replyTo: parsed.data.email,
    subject: `Event submitted: ${parsed.data.eventName} (${cityName(city)})`,
    text: notificationText({
      city,
      eventName: parsed.data.eventName,
      eventDay: parsed.data.eventDay,
      place: parsed.data.place,
      url: parsed.data.url,
      email: parsed.data.email,
      note: parsed.data.note,
      source,
    }),
  });
  if (!mailed) {
    return { status: "failed" };
  }
  if (form.get("subscribe") === "yes") {
    const optIn = new FormData();
    optIn.set("email", parsed.data.email);
    optIn.set("consent", "yes");
    optIn.set("locale", "en");
    optIn.set("edition", city);
    optIn.set("source", "submit");
    await subscribeNewsletterAction({ status: "idle" }, optIn);
  }
  return { status: "sent" };
}
