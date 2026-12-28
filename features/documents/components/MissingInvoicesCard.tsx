import { FileSearch, Mail } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";
import { GmailHunt } from "@/features/mail/components/GmailHunt";
import type { GmailNotice } from "@/features/mail/match";
import { invoiceRequest, type MissingInvoices } from "@/features/documents/missing-invoices";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Facturas que te faltan",
    intro: "NEVIO ha buscado los pagos de tu actividad sin factura adjunta y los ha agrupado por proveedor. Pide cada una con un clic: el correo ya está escrito.",
    vat: "IVA que puedes perder",
    count: (n: number) => (n === 1 ? "1 pago sin factura" : `${n} pagos sin factura`),
    payments: (n: number) => (n === 1 ? "1 pago" : `${n} pagos`),
    ask: "Pedir la factura",
    more: (n: number) => `y ${n} proveedores más, en Movimientos.`,
    done: "Todos los pagos de tu actividad tienen su factura. Nada que buscar.",
    note: "El correo se abre en tu programa de correo, sin destinatario: lo envías tú. Cuando llegue la factura, súbela aquí y adjúntala al pago.",
  },
  en: {
    title: "Invoices you are missing",
    intro: "NEVIO looked for the payments of your activity with no invoice attached and grouped them by supplier. Ask for each one in a click: the email is already written.",
    vat: "VAT you can lose",
    count: (n: number) => (n === 1 ? "1 payment without an invoice" : `${n} payments without an invoice`),
    payments: (n: number) => (n === 1 ? "1 payment" : `${n} payments`),
    ask: "Ask for the invoice",
    more: (n: number) => `and ${n} more suppliers, in Transactions.`,
    done: "Every payment of your activity has its invoice. Nothing to look for.",
    note: "The email opens in your mail program, with no recipient: you send it. When the invoice arrives, upload it here and attach it to the payment.",
  },
} as const;

/** The invoice hunt: what is missing, what it is worth, and a written request per supplier. Same card in the app and the demo. */
export function MissingInvoicesCard({
  locale,
  missing,
  demo = false,
  gmail = null,
}: {
  locale: UiLocale;
  missing: MissingInvoices;
  demo?: boolean;
  /** Null hides the Gmail search: it is not configured. Otherwise the connected address, or null inside. */
  gmail?: { email: string | null; notice?: GmailNotice | null; paid?: boolean } | null;
}) {
  const t = text[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const fmt = { money, date: (iso: string) => formatDate(iso, locale) };
  const shown = missing.groups.slice(0, 6);

  return (
    <section aria-labelledby="missing-invoices-title" className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0 max-w-xl">
          <h2 id="missing-invoices-title" className="flex items-center gap-2 text-xl font-semibold text-navy">
            <FileSearch aria-hidden="true" className="h-5 w-5 text-brand-action" />
            {t.title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">{missing.count > 0 ? t.intro : t.done}</p>
        </div>
        {missing.count > 0 ? (
          <div className="rounded-card bg-amber-50 px-4 py-3 text-right">
            <p className="text-xs font-medium text-amber-900">{missing.vatAtStakeMinor > 0 ? t.vat : t.count(missing.count)}</p>
            <p className="text-3xl font-semibold tracking-tight tabular-nums text-amber-900">{missing.vatAtStakeMinor > 0 ? money(missing.vatAtStakeMinor) : money(missing.totalMinor)}</p>
            {missing.vatAtStakeMinor > 0 ? <p className="text-xs text-amber-900">{t.count(missing.count)}</p> : null}
          </div>
        ) : null}
      </div>

      {gmail && (missing.count > 0 || gmail.email) ? <GmailHunt locale={locale} email={gmail.email} notice={gmail.notice ?? null} paid={gmail.paid ?? true} demo={demo} /> : null}

      {shown.length > 0 ? (
        <ul className="divide-y divide-line border-t border-line">
          {shown.map((group) => (
            <li key={group.supplier} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="truncate font-semibold text-navy">{group.supplier}</p>
                <p className="text-sm text-muted">
                  {t.payments(group.count)} · {money(group.totalMinor)}
                </p>
              </div>
              {demo ? (
                <span className={buttonClassName("primary", "h-9 cursor-default px-4 opacity-90")}>
                  <Mail aria-hidden="true" className="mr-2 h-4 w-4" />
                  {t.ask}
                </span>
              ) : (
                <a href={invoiceRequest(group, locale, fmt).mailto} className={buttonClassName("primary", "h-9 px-4")}>
                  <Mail aria-hidden="true" className="mr-2 h-4 w-4" />
                  {t.ask}
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {missing.count > 0 ? (
        <p className="border-t border-line px-5 py-3 text-xs leading-5 text-muted sm:px-6">
          {missing.groups.length > shown.length ? `${t.more(missing.groups.length - shown.length)} ` : ""}
          {t.note}
        </p>
      ) : null}
    </section>
  );
}
