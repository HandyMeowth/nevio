import Link from "next/link";
import { ArrowRight, CalendarClock, Eye, FileSearch, Gauge } from "lucide-react";
import { demoBase } from "@/features/demo/modules";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    eyebrow: "Más que calcular",
    title: "NEVIO busca dinero por ti",
    intro: "Cuatro ayudas que trabajan sobre tus propias cifras. Sin pedirlas y sin saber de impuestos.",
    open: "Verlo en la demo",
    cards: [
      { title: "Antes del 31 de diciembre", body: "Mueve dos controles y mira cuánto baja tu Renta si adelantas un gasto o aportas a un plan de pensiones.", link: "Verlo en la demo" },
      { title: "Facturas que te faltan", body: "NEVIO encuentra los pagos sin factura, te dice el IVA que puedes perder y te deja escrito el correo para pedirla.", link: "Verlo en la demo" },
      { title: "Lo que Hacienda ya sabe de ti", body: "Tus clientes también declaran lo que te pagan. NEVIO lo compara con tus cifras antes de que presentes.", link: "Verlo en la demo" },
      { title: "¿Cobras lo suficiente?", body: "Di cuánto quieres que te quede al mes y sal con tu tarifa mínima por hora, con cuota y Renta dentro.", link: "Abrir la calculadora" },
    ],
  },
  en: {
    eyebrow: "More than sums",
    title: "NEVIO looks for money for you",
    intro: "Four helpers that work on your own figures. Without asking, and without knowing about tax.",
    open: "See it in the demo",
    cards: [
      { title: "Before 31 December", body: "Move two controls and see how far your income tax drops if you bring an expense forward or pay into a pension plan.", link: "See it in the demo" },
      { title: "Invoices you are missing", body: "NEVIO finds the payments with no invoice, tells you the VAT you can lose and leaves the request email written.", link: "See it in the demo" },
      { title: "What the tax agency already knows", body: "Your clients also report what they pay you. NEVIO compares it with your figures before you file.", link: "See it in the demo" },
      { title: "Do you charge enough?", body: "Say what you want left each month and leave with your lowest hourly rate, contribution and income tax inside.", link: "Open the calculator" },
    ],
  },
} as const;

const icons = [CalendarClock, FileSearch, Eye, Gauge] as const;

/** The four helpers that go beyond working out a return, on the home page. */
export function MoneyFinders({ locale }: { locale: UiLocale }) {
  const t = text[locale];
  const base = demoBase(locale);
  const hrefs = [`${base}/ahorros`, `${base}/justificantes`, `${base}/impuestos`, "/calculadoras/tarifa-autonomo"];
  return (
    <section aria-labelledby="finders-heading" className="mt-12">
      <p className="inline-flex rounded-pill bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{t.eyebrow}</p>
      <h2 id="finders-heading" className="mt-4 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
        {t.title}
      </h2>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.intro}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.cards.map((card, index) => {
          const Icon = icons[index];
          return (
            <li key={card.title} className="group relative flex flex-col rounded-card border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-[#15803d]">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-lg font-bold tracking-tight text-navy">
                <Link href={hrefs[index]} className="after:absolute after:inset-0">
                  {card.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">{card.body}</p>
              <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-brand-action">
                {card.link}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
