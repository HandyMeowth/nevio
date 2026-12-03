import { retaMultiActivityRefundRegistry, retaMultiActivityRefundSubject } from "@/features/taxes/rules/es/reta-multi-activity-refund";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<
  UiLocale,
  { title: string; body: (threshold: string, percent: number, cap: number) => string; note: (months: number) => string; source: string }
> = {
  en: {
    title: "Are you also an employee?",
    body: (threshold, percent, cap) =>
      `If your yearly contributions for common contingencies, as self-employed and as an employee (employer's share included), exceed ${threshold}, you are entitled to a refund of ${percent}% of the excess, up to ${cap}% of what you paid as self-employed for common contingencies.`,
    note: (months) =>
      `The Seguridad Social pays it within ${months} months of the yearly regularisation. NEVIO does not compute it: it does not know the contributions of your employment.`,
    source: "Source: Seguridad Social",
  },
  es: {
    title: "¿También trabajas por cuenta ajena?",
    body: (threshold, percent, cap) =>
      `Si tus cotizaciones anuales por contingencias comunes, como autónomo y como asalariado (incluida la aportación de la empresa), superan ${threshold}, tienes derecho al reintegro del ${percent} % del exceso, con el tope del ${cap} % de lo que hayas ingresado como autónomo por contingencias comunes.`,
    note: (months) =>
      `La Seguridad Social lo abona en un plazo máximo de ${months} meses desde la regularización anual. NEVIO no lo calcula: no conoce las cotizaciones de tu empleo.`,
    source: "Fuente: Seguridad Social",
  },
};

/** The refund for people in pluriactividad, stated from its rule. Nothing when no reviewed rule covers the date. */
export function MultiActivityNote({ locale, onDate }: { locale: UiLocale; onDate: string }) {
  const rule = retaMultiActivityRefundRegistry.applicable(retaMultiActivityRefundSubject, onDate);
  const source = rule?.sources[0];
  if (!rule || !source) {
    return null;
  }
  const t = text[locale];
  return (
    <aside className="rounded-card border border-line bg-brand-soft/50 p-5 text-sm leading-6 text-ink">
      <h2 className="text-lg font-bold text-navy">{t.title}</h2>
      <p className="mt-2">
        {t.body(formatMoney(rule.value.thresholdMinor, "EUR", locale), rule.value.refundPercent, rule.value.capPercentOfRetaContributions)}
      </p>
      <p className="mt-2 text-muted">{t.note(rule.value.paidWithinMonths)}</p>
      <a href={source.url} rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-brand-action underline decoration-line underline-offset-4">
        {t.source}
      </a>
    </aside>
  );
}
