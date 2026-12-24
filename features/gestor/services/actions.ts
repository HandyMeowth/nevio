"use server";

import { sendEmail } from "@/lib/email/send";
import { legalOwner } from "@/lib/legal/owner";
import { getSessionContext } from "@/lib/auth/session";
import { createShare, revokeShares } from "@/features/gestor/services/shares";
import { gestorPartner, partnerMode, partnerRequest, partnerRequestCopy } from "@/features/gestor/partner";
import { siteUrl } from "@/lib/site";

export type GestorRequestState = { status: "idle" | "sent" | "error" };

const needs = { quarterly: "Trimestrales (303, 130)", renta: "Renta", both: "Trimestrales y Renta" } as const;

/**
 * A person asks to have a gestor file for them. Until the partner gestoría is signed, the request goes to
 * Benoit by email, with the person's address as reply-to so he can answer. Nothing else about them is sent.
 */
export async function requestGestorAction(_previous: GestorRequestState, form: FormData): Promise<GestorRequestState> {
  const context = await getSessionContext();
  if (!context) {
    return { status: "error" };
  }
  const need = form.get("need");
  if (need !== "quarterly" && need !== "renta" && need !== "both") {
    return { status: "error" };
  }
  const email = context.user.email?.trim() ?? "";
  if (!email.includes("@")) {
    return { status: "error" };
  }
  // With the partner's address set, the request goes to them, and only if the person ticked the box.
  if (partnerMode(gestorPartner) === "email" && gestorPartner.requestEmail) {
    if (form.get("consent") !== "on") {
      return { status: "error" };
    }
    const locale = form.get("locale") === "en" ? "en" : "es";
    const request = partnerRequest({ email, need, locale, discountPercent: gestorPartner.discountPercent, months: gestorPartner.months });
    const delivered = await sendEmail({ to: gestorPartner.requestEmail, replyTo: email, subject: request.subject, text: request.text });
    if (delivered) {
      // A copy for Benoit, to count the requests sent to the partner.
      await sendEmail({ to: legalOwner.email, subject: `Copia: ${request.subject}`, text: `Enviado a ${gestorPartner.name} (${gestorPartner.requestEmail}).\n\n${request.text}` });
      // The person's own copy: what happens next, and how to file if they don't go ahead.
      const copy = partnerRequestCopy({ partnerName: gestorPartner.name, need, locale, discountPercent: gestorPartner.discountPercent, months: gestorPartner.months, appUrl: siteUrl });
      await sendEmail({ to: email, subject: copy.subject, text: copy.text });
    }
    return { status: delivered ? "sent" : "error" };
  }
  const sent = await sendEmail({
    to: legalOwner.email,
    replyTo: email,
    subject: `NEVIO: quiere que un gestor presente (${needs[need]})`,
    text: `Una persona usuaria de NEVIO pide que un gestor presente por ella.\n\nQué: ${needs[need]}\nCuenta: ${email}\n\nResponde a este correo para escribirle directamente.`,
  });
  return { status: sent ? "sent" : "error" };
}

export type ShareState = { status: "idle" | "created" | "revoked" | "error"; link?: string };

/** A new read-only link for the gestor. The old link stops working. The link is shown once. */
export async function createShareAction(_previous: ShareState, _form: FormData): Promise<ShareState> {
  const context = await getSessionContext();
  if (!context) return { status: "error" };
  try {
    const token = await createShare(context.supabase, context.user.id);
    return { status: "created", link: `${siteUrl}/compartido/${token}` };
  } catch {
    return { status: "error" };
  }
}

export async function revokeShareAction(_previous: ShareState, _form: FormData): Promise<ShareState> {
  const context = await getSessionContext();
  if (!context) return { status: "error" };
  try {
    await revokeShares(context.supabase, context.user.id);
    return { status: "revoked" };
  } catch {
    return { status: "error" };
  }
}
