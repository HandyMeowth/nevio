import { baseChoice } from "@/features/social-security/base-choice";
import type { RetaEstimate } from "@/features/social-security/reta";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<
  UiLocale,
  { title: string; choice: string; minimum: string; maximum: string; base: string; monthly: string; yearly: string; extra: (monthly: string, yearly: string) => string; note: string }
> = {
  en: {
    title: "What each base costs",
    choice: "Base chosen",
    minimum: "Minimum of your bracket",
    maximum: "Maximum of your bracket",
    base: "Base",
    monthly: "Per month",
    yearly: "Over 12 months",
    extra: (monthly, yearly) => `The maximum base costs ${monthly} more a month, ${yearly} more over 12 months. Any base between the two is allowed.`,
    note: "NEVIO compares the cost only. It does not say which base to choose and does not compute what the base changes in your benefits (sick leave, retirement): ask the Seguridad Social.",
  },
  es: {
    title: "Lo que cuesta cada base",
    choice: "Base elegida",
    minimum: "Mínima de tu tramo",
    maximum: "Máxima de tu tramo",
    base: "Base",
    monthly: "Al mes",
    yearly: "En 12 meses",
    extra: (monthly, yearly) => `La base máxima cuesta ${monthly} más al mes, ${yearly} más en 12 meses. Puedes elegir cualquier base entre las dos.`,
    note: "NEVIO solo compara el coste. No dice qué base elegir ni calcula lo que la base cambia en tus prestaciones (baja, jubilación): consúltalo con la Seguridad Social.",
  },
};

/** The cost of the minimum and the maximum base of the bracket, side by side. */
export function BaseChoiceTable({ steps, locale }: { steps: RetaEstimate["steps"]; locale: UiLocale }) {
  const choice = baseChoice(steps);
  if (!choice || choice.extraMonthlyMinor === 0) {
    return null;
  }
  const t = text[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const rows = [
    { label: t.minimum, value: choice.minimum },
    { label: t.maximum, value: choice.maximum },
  ];
  return (
    <div>
      <h3 className="text-2xl font-semibold text-navy">{t.title}</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm leading-6">
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-2 pr-4 font-medium">{t.choice}</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">{t.base}</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">{t.monthly}</th>
              <th scope="col" className="py-2 text-right font-medium">{t.yearly}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line">
                <th scope="row" className="py-2 pr-4 font-semibold text-navy">{row.label}</th>
                <td className="py-2 pr-4 text-right tabular-nums text-ink">{money(row.value.baseMinor)}</td>
                <td className="py-2 pr-4 text-right font-semibold tabular-nums text-navy">{money(row.value.monthlyMinor)}</td>
                <td className="py-2 text-right font-semibold tabular-nums text-navy">{money(row.value.yearlyMinor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-6 text-ink">{t.extra(money(choice.extraMonthlyMinor), money(choice.extraYearlyMinor))}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{t.note}</p>
    </div>
  );
}
