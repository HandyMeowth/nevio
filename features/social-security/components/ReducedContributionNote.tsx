import { retaReducedContributionRegistry, retaReducedContributionSubject } from "@/features/taxes/rules/es/reta-reduced-contribution";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<UiLocale, { title: string; body: (amount: string, months: number, longer: number) => string; note: string; source: string }> = {
  en: {
    title: "Is this your first registration?",
    body: (amount, months, longer) =>
      `A reduced contribution of ${amount} a month applies in the first ${months} months, and for ${longer} months when your yearly net income is below the minimum wage (SMI).`,
    note: "The range above does not include it. NEVIO does not check whether you are entitled to it: ask the Seguridad Social.",
    source: "Source: Seguridad Social",
  },
  es: {
    title: "¿Es tu primer alta?",
    body: (amount, months, longer) =>
      `Se aplica una cuota reducida de ${amount} al mes durante los ${months} primeros meses, y durante ${longer} meses si tus rendimientos netos anuales son inferiores al salario mínimo (SMI).`,
    note: "La horquilla de arriba no la incluye. NEVIO no comprueba si tienes derecho a ella: consúltalo con la Seguridad Social.",
    source: "Fuente: Seguridad Social",
  },
};

/** The reduced contribution for new registrations, stated from its rule. Nothing when no reviewed rule covers the date. */
export function ReducedContributionNote({ locale, onDate }: { locale: UiLocale; onDate: string }) {
  const rule = retaReducedContributionRegistry.applicable(retaReducedContributionSubject, onDate);
  const source = rule?.sources[0];
  if (!rule || rule.status === "draft" || !source) {
    return null;
  }
  const t = text[locale];
  return (
    <aside className="rounded-card border border-line bg-brand-soft/50 p-5 text-sm leading-6 text-ink">
      <h2 className="text-lg font-bold text-navy">{t.title}</h2>
      <p className="mt-2">{t.body(formatMoney(rule.value.monthlyMinor, "EUR", locale), rule.value.months, rule.value.monthsWhenBelowMinimumWage)}</p>
      <p className="mt-2 text-muted">{t.note}</p>
      <a href={source.url} rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-brand-action underline decoration-line underline-offset-4">
        {t.source}
      </a>
    </aside>
  );
}
