import { Sparkles } from "lucide-react";
import { founderPercentOff, founderPriceMinor, type FounderPlaces } from "@/features/billing/founder";
import { monthlyPriceMinor, planCurrency, yearlyPriceMinor } from "@/features/billing/plan";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Oferta Fundador",
    body: (percent: number) => `−${percent} % para siempre, mientras mantengas la suscripción. Solo para los primeros abonados.`,
    prices: (monthly: string, yearly: string) => `${monthly} al mes o ${yearly} al año, sin IVA y sin permanencia.`,
    left: (left: number, total: number) => (left === 1 ? `Queda 1 plaza de ${total}.` : `Quedan ${left} plazas de ${total}.`),
    applied: "Se aplica sola al suscribirte.",
  },
  en: {
    title: "Founder offer",
    body: (percent: number) => `${percent}% off for good, as long as you keep the subscription. Only for the first subscribers.`,
    prices: (monthly: string, yearly: string) => `${monthly} a month or ${yearly} a year, before VAT, no commitment.`,
    left: (left: number, total: number) => (left === 1 ? `1 place left out of ${total}.` : `${left} places left out of ${total}.`),
    applied: "Applied for you when you subscribe.",
  },
} as const;

/** The Fundador offer and its places left, on the prices page and in Settings. Shown only while Stripe has places. */
export function FounderOffer({ locale, places }: { locale: UiLocale; places: FounderPlaces | null }) {
  if (!places) return null;
  const t = text[locale];
  const money = (minor: number) => formatMoney(minor, planCurrency, locale);
  return (
    <section className="rounded-card border border-[#16a34a]/40 bg-[#16a34a]/10 p-5" aria-labelledby="founder-heading">
      <h2 id="founder-heading" className="flex items-center gap-2 text-lg font-bold text-navy">
        <Sparkles aria-hidden="true" className="h-5 w-5 text-[#15803d]" />
        {t.title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink">{t.body(founderPercentOff)}</p>
      <p className="mt-1 text-sm leading-6 text-ink">
        <span className="mr-2 text-muted line-through">{money(monthlyPriceMinor)}</span>
        <strong className="text-navy">{t.prices(money(founderPriceMinor(monthlyPriceMinor)), money(founderPriceMinor(yearlyPriceMinor)))}</strong>
      </p>
      <p className="mt-2 text-sm font-semibold text-[#15803d]">
        {t.left(places.left, places.total)} {t.applied}
      </p>
    </section>
  );
}
