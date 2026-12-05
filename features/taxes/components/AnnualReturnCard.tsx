import { Card } from "@/components/ui/card";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { annualReturnRegistry, annualReturnSubject } from "@/features/taxes/rules/es/annual-return";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<
  UiLocale,
  {
    title: (year: number) => string;
    obligation: string;
    dates: (year: number, from: string, to: string, form: string) => string;
    figuresTitle: (year: number) => string;
    income: string;
    expenses: string;
    withholdings: string;
    noFigures: string;
    missing: (count: number) => string;
    limits: string;
    source: string;
  }
> = {
  en: {
    title: (year) => `Yearly income tax return ${year}`,
    obligation: "If you were registered as self-employed (RETA) at any time in the year, you must file the yearly return, whatever your income.",
    dates: (year, from, to, form) => `It is filed with form ${form}. The ${year} return was filed from ${from} to ${to}. The dates for this year's return are not published yet.`,
    figuresTitle: (year) => `Figures of your activity in ${year}, from what you recorded`,
    income: "Income without VAT",
    expenses: "Expenses without VAT",
    withholdings: "Income tax withheld by clients",
    noFigures: "No business movement with its details yet. Add them in Movements to see your figures here.",
    missing: (count) => `${count} business movement(s) have no VAT details and are not counted.`,
    limits: "These are the figures of your activity, not your return. NEVIO does not decide whether an expense is deductible, and it does not know your Modelo 130 payments, your savings income or your deductions. Check each figure against the data the tax agency shows you.",
    source: "Source: Agencia Tributaria",
  },
  es: {
    title: (year) => `Declaración de la Renta ${year}`,
    obligation: "Si has estado de alta como autónomo (RETA) en algún momento del año, tienes que presentar la declaración anual, sea cual sea tu rendimiento.",
    dates: (year, from, to, form) => `Se presenta con el modelo ${form}. La Renta ${year} se presentó del ${from} al ${to}. Las fechas de la declaración de este año aún no están publicadas.`,
    figuresTitle: (year) => `Cifras de tu actividad en ${year}, según lo que has registrado`,
    income: "Ingresos sin IVA",
    expenses: "Gastos sin IVA",
    withholdings: "IRPF retenido por tus clientes",
    noFigures: "Aún no hay movimientos de la actividad con sus datos. Añádelos en Movimientos para ver aquí tus cifras.",
    missing: (count) => `${count} movimiento(s) de la actividad no tienen datos de IVA y no se cuentan.`,
    limits: "Estas son las cifras de tu actividad, no tu declaración. NEVIO no decide si un gasto es deducible y no conoce tus pagos del Modelo 130, tus rentas del ahorro ni tus deducciones. Comprueba cada cifra con los datos fiscales que te muestra la Agencia Tributaria.",
    source: "Fuente: Agencia Tributaria",
  },
};

/** What the yearly return asks of a self-employed person, with the year's figures of the activity. The tax itself is estimated by the Renta card. */
export function AnnualReturnCard({
  year,
  onDate,
  suggestion,
  locale,
}: {
  year: number;
  onDate: string;
  suggestion: Modelo130Suggestion | null;
  locale: UiLocale;
}) {
  const rule = annualReturnRegistry.applicable(annualReturnSubject, onDate);
  const source = rule?.sources[0];
  if (!rule || !source) {
    return null;
  }
  const t = text[locale];
  const campaign = rule.value.lastCampaign;
  const rows: [string, number][] =
    suggestion && suggestion.counts.used > 0
      ? [
          [t.income, suggestion.incomeMinor],
          [t.expenses, suggestion.expensesMinor],
          [t.withholdings, suggestion.withholdingsMinor],
        ]
      : [];
  return (
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">{t.title(year)}</h2>
      <p className="mt-3 text-sm leading-6 text-ink">{t.obligation}</p>
      <p className="mt-2 text-sm leading-6 text-ink">
        {t.dates(campaign.fiscalYear, formatDate(campaign.from, locale), formatDate(campaign.to, locale), rule.value.form)}
      </p>
      <h3 className="mt-5 text-base font-bold text-navy">{t.figuresTitle(year)}</h3>
      {rows.length > 0 ? (
        <dl className="mt-3 divide-y divide-line text-sm">
          {rows.map(([label, minor]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-2">
              <dt className="text-ink">{label}</dt>
              <dd className="font-semibold tabular-nums text-navy">{formatMoney(minor, "EUR", locale)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-2 text-sm leading-6 text-muted">{t.noFigures}</p>
      )}
      {suggestion && suggestion.counts.missingDetails > 0 ? <p className="mt-2 text-sm leading-6 text-muted">{t.missing(suggestion.counts.missingDetails)}</p> : null}
      <p className="mt-4 text-sm leading-6 text-muted">{t.limits}</p>
      <a href={source.url} rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-brand-action underline decoration-line underline-offset-4">
        {t.source}
      </a>
    </Card>
  );
}
