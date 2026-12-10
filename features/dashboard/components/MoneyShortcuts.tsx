import Link from "next/link";
import { ArrowRight, CalendarClock, Eye, FileSearch, Gauge } from "lucide-react";
import { daysLeftInYear } from "@/features/savings/year-end";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Para pagar menos y cobrar mejor",
    yearEnd: (days: number) => `Antes del 31 de diciembre · ${days === 1 ? "último día" : `quedan ${days} días`}`,
    yearEndBody: "Un gasto o un plan de pensiones: mira cuánto baja tu Renta.",
    invoices: "Facturas que te faltan",
    invoicesBody: "Los pagos sin factura y el correo para pedirla.",
    hacienda: "Lo que Hacienda ya sabe de ti",
    haciendaBody: "Lo que declaran tus clientes, frente a tus cifras.",
    rate: "¿Cobras lo suficiente?",
    rateBody: "Tu tarifa mínima por hora.",
  },
  en: {
    title: "To pay less and charge better",
    yearEnd: (days: number) => `Before 31 December · ${days === 1 ? "last day" : `${days} days left`}`,
    yearEndBody: "An expense or a pension plan: see how far your income tax drops.",
    invoices: "Invoices you are missing",
    invoicesBody: "Payments with no invoice, and the email to ask for it.",
    hacienda: "What the tax agency already knows",
    haciendaBody: "What your clients report, next to your figures.",
    rate: "Do you charge enough?",
    rateBody: "Your lowest hourly rate.",
  },
} as const;

/** Four doors from the overview to the helpers that find money. The same row in the app and the demo. */
export function MoneyShortcuts({ locale, today, hrefs }: { locale: UiLocale; today: string; hrefs: { savings: string; documents: string; taxes: string } }) {
  const t = text[locale];
  const days = daysLeftInYear(today);
  const items = [
    ...(days > 0 ? [{ icon: CalendarClock, title: t.yearEnd(days), body: t.yearEndBody, href: `${hrefs.savings}#year-end-title` }] : []),
    { icon: FileSearch, title: t.invoices, body: t.invoicesBody, href: `${hrefs.documents}#missing-invoices-title` },
    { icon: Eye, title: t.hacienda, body: t.haciendaBody, href: `${hrefs.taxes}#hacienda-view-title` },
    { icon: Gauge, title: t.rate, body: t.rateBody, href: `${hrefs.savings}#fair-rate-title` },
  ];
  return (
    <section aria-labelledby="money-shortcuts">
      <h2 id="money-shortcuts" className="text-base font-semibold text-navy">
        {t.title}
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.href} className="group relative flex items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#15803d]">
              <item.icon aria-hidden="true" className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <Link href={item.href} className="block text-sm font-semibold text-navy after:absolute after:inset-0">
                {item.title}
              </Link>
              <span className="mt-0.5 block text-sm leading-5 text-muted">{item.body}</span>
            </span>
            <ArrowRight aria-hidden="true" className="ml-auto mt-1 h-4 w-4 shrink-0 text-brand-action transition group-hover:translate-x-0.5" />
          </li>
        ))}
      </ul>
    </section>
  );
}
