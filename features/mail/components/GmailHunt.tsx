"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, MailSearch, Paperclip } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";
import type { GmailNotice, InvoiceProposal } from "@/features/mail/match";
import { attachFoundInvoiceAction, huntInvoicesAction, type HuntState } from "@/features/mail/services/actions";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Deja que NEVIO las busque en tu Gmail",
    pitch: "Conecta tu Gmail y NEVIO busca el PDF de cada pago sin factura. Tú confirmas y queda adjunto.",
    promise: "Solo lectura. NEVIO busca correos con PDF de tus proveedores, no lee el resto, no envía ni borra nada, y puedes desconectarlo cuando quieras.",
    connect: "Conectar Gmail",
    connected: (email: string) => `Gmail conectado: ${email}`,
    search: "Buscar mis facturas",
    searching: "Buscando en tu Gmail...",
    disconnect: "Desconectar",
    found: (n: number) => (n === 1 ? "1 factura encontrada" : `${n} facturas encontradas`),
    none: (n: number) => `Nada encontrado para ${n} ${n === 1 ? "proveedor" : "proveedores"}. Pide la factura con el botón de arriba.`,
    attach: "Adjuntar",
    attachAll: "Adjuntar todas",
    attached: "Adjuntada",
    attaching: "Adjuntando...",
    failed: "No se pudo adjuntar",
    planTitle: "Adjuntarlas forma parte del plan NEVIO",
    planBody: "Buscar es gratis. Con el plan, cada PDF queda guardado junto a su pago, con un clic.",
    planCta: "Ver el plan NEVIO",
    mailOf: (date: string) => `Correo del ${date}`,
    errors: { off: "La conexión con Gmail no está disponible.", "not-connected": "Gmail ya no está conectado. Vuelve a conectarlo.", read: "No se pudieron leer tus movimientos." },
    notices: { connected: "Gmail conectado. Ya puedes buscar tus facturas.", cancelled: "No se conectó Gmail.", failed: "No se pudo conectar Gmail. Inténtalo de nuevo y acepta el acceso de lectura.", disconnected: "Gmail desconectado.", off: "La conexión con Gmail no está disponible." },
  },
  en: {
    title: "Let NEVIO look for them in your Gmail",
    pitch: "Connect your Gmail and NEVIO looks for the PDF of each payment with no invoice. You confirm and it is attached.",
    promise: "Read only. NEVIO searches emails with a PDF from your suppliers, reads nothing else, sends and deletes nothing, and you can disconnect it at any time.",
    connect: "Connect Gmail",
    connected: (email: string) => `Gmail connected: ${email}`,
    search: "Find my invoices",
    searching: "Searching your Gmail...",
    disconnect: "Disconnect",
    found: (n: number) => (n === 1 ? "1 invoice found" : `${n} invoices found`),
    none: (n: number) => `Nothing found for ${n} ${n === 1 ? "supplier" : "suppliers"}. Ask for the invoice with the button above.`,
    attach: "Attach",
    attachAll: "Attach all",
    attached: "Attached",
    attaching: "Attaching...",
    failed: "Could not attach",
    planTitle: "Attaching them is part of the NEVIO plan",
    planBody: "Searching is free. With the plan, each PDF is saved next to its payment, in one click.",
    planCta: "See the NEVIO plan",
    mailOf: (date: string) => `Email of ${date}`,
    errors: { off: "The Gmail connection is not available.", "not-connected": "Gmail is no longer connected. Connect it again.", read: "Your movements could not be read." },
    notices: { connected: "Gmail connected. You can now look for your invoices.", cancelled: "Gmail was not connected.", failed: "Gmail could not be connected. Try again and accept the read access.", disconnected: "Gmail disconnected.", off: "The Gmail connection is not available." },
  },
} as const;

const green = "bg-[#16a34a]! text-white! hover:bg-[#15803d]!";
const keyOf = (proposal: InvoiceProposal) => `${proposal.expense.id}:${proposal.attachment.messageId}:${proposal.attachment.attachmentId}`;

/** The Gmail side of the invoice hunt. `email` null: not connected yet. In the demo nothing is clickable. */
export function GmailHunt({ locale, email, notice = null, demo = false, paid = true }: { locale: UiLocale; email: string | null; notice?: GmailNotice | null; demo?: boolean; paid?: boolean }) {
  const t = text[locale];
  const money = (minor: number) => formatMoney(Math.abs(minor), "EUR", locale);
  const [state, setState] = useState<HuntState>({ status: "idle" });
  const [done, setDone] = useState<Record<string, "attached" | "failed" | "busy">>({});
  const [pending, start] = useTransition();
  const [locked, setLocked] = useState(!paid);

  async function attach(proposal: InvoiceProposal) {
    const key = keyOf(proposal);
    setDone((current) => ({ ...current, [key]: "busy" }));
    const result = await attachFoundInvoiceAction({ transactionId: proposal.expense.id, messageId: proposal.attachment.messageId, attachmentId: proposal.attachment.attachmentId, fileName: proposal.attachment.fileName });
    if (result.status === "error" && result.code === "plan") {
      setLocked(true);
      setDone((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
      return;
    }
    setDone((current) => ({ ...current, [key]: result.status === "attached" ? "attached" : "failed" }));
  }

  const proposals = state.status === "found" ? state.proposals : [];
  const open = proposals.filter((proposal) => done[keyOf(proposal)] !== "attached");

  return (
    <div className="border-t border-line bg-brand-soft/40 px-5 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 max-w-xl">
          <p className="flex items-center gap-2 text-sm font-semibold text-navy">
            <MailSearch aria-hidden="true" className="h-4 w-4 text-brand-action" />
            {email ? t.connected(email) : t.title}
          </p>
          {email ? null : <p className="mt-1 text-sm leading-6 text-ink">{t.pitch}</p>}
        </div>
        {demo ? (
          <span className={buttonClassName("primary", `h-10 cursor-default px-4 ${green}`)}>{t.connect}</span>
        ) : email ? (
          <button type="button" disabled={pending} onClick={() => start(async () => setState(await huntInvoicesAction()))} className={buttonClassName("primary", `h-10 px-4 ${green}`)}>
            {pending ? t.searching : t.search}
          </button>
        ) : (
          <form action="/api/mail/google/start" method="post">
            <button type="submit" className={buttonClassName("primary", `h-10 px-4 ${green}`)}>
              {t.connect}
            </button>
          </form>
        )}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">{t.promise}</p>
      {notice ? (
        <p role="status" className="mt-2 text-sm font-medium text-navy">
          {t.notices[notice]}
        </p>
      ) : null}
      {state.status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {t.errors[state.code]}
        </p>
      ) : null}

      {state.status === "found" ? (
        <div className="mt-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-navy">{proposals.length > 0 ? t.found(proposals.length) : t.none(state.searched)}</p>
            {open.length > 1 && !locked ? (
              <button type="button" onClick={() => open.forEach((proposal) => void attach(proposal))} className={buttonClassName("primary", `h-9 px-4 ${green}`)}>
                {t.attachAll}
              </button>
            ) : null}
          </div>
          {locked && proposals.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3">
              <div className="min-w-0 max-w-md">
                <p className="text-sm font-semibold text-navy">{t.planTitle}</p>
                <p className="mt-0.5 text-xs leading-5 text-muted">{t.planBody}</p>
              </div>
              <Link href="/settings" className={buttonClassName("primary", `h-10 px-4 ${green}`)}>
                {t.planCta}
              </Link>
            </div>
          ) : null}
          <ul className="mt-2 divide-y divide-line rounded-card border border-line bg-surface">
            {proposals.map((proposal) => {
              const status = done[keyOf(proposal)];
              return (
                <li key={keyOf(proposal)} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">
                      {proposal.expense.supplier} · {formatDate(proposal.expense.bookingDate, locale)} · {money(proposal.expense.amountMinor)}
                    </p>
                    <p className="flex items-center gap-1 truncate text-xs text-muted">
                      <Paperclip aria-hidden="true" className="h-3 w-3 shrink-0" />
                      {proposal.attachment.fileName} · {t.mailOf(formatDate(proposal.attachment.date, locale))} · {proposal.attachment.subject}
                    </p>
                  </div>
                  {status === "attached" ? (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#15803d]">
                      <Check aria-hidden="true" className="h-4 w-4" />
                      {t.attached}
                    </span>
                  ) : locked ? null : (
                    <button type="button" disabled={status === "busy"} onClick={() => void attach(proposal)} className={buttonClassName("primary", `h-9 px-4 ${green}`)}>
                      {status === "failed" ? t.failed : status === "busy" ? t.attaching : t.attach}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {email && !demo ? (
        <form action="/api/mail/google/disconnect" method="post" className="mt-3">
          <button type="submit" className="text-xs font-semibold text-muted underline underline-offset-2">
            {t.disconnect}
          </button>
        </form>
      ) : null}
    </div>
  );
}
