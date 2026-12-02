import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { modelo303BoxOrder, modelo303Quarters, type Modelo303Estimate } from "@/features/taxes/modelo303";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { taxesText } from "@/lib/i18n/taxes";

/** A plain GET form, so the estimate works without client code. Nothing is saved. */
export function Modelo303Card({
  quarter,
  credits,
  estimate,
  message,
  locale,
}: {
  quarter: number | null;
  credits: string;
  estimate: Modelo303Estimate | null;
  message: string | null;
  locale: string;
}) {
  const language = uiLocale(locale);
  const t = taxesText[language].m303;
  const money = (minor: number) => formatMoney(minor, "EUR", language);
  return (
    <section id="modelo-303" className="scroll-mt-6">
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">Modelo 303</h2>
      <p className="mt-2 text-sm leading-6 text-ink">
        {t.intro}
      </p>
      <form method="get" action="/taxes#modelo-303" className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end">
        <label className="block text-sm font-medium text-navy" htmlFor="vatQuarter">
          {t.quarterOf}
          <Select id="vatQuarter" name="vatQuarter" defaultValue={quarter === null ? "4" : String(quarter)} className="mt-2">
            {modelo303Quarters.map((value) => (
              <option key={value} value={value}>
                {t.quarter(value)}
              </option>
            ))}
          </Select>
        </label>
        <label className="block text-sm font-medium text-navy" htmlFor="vatCredits">
          {t.credits}
          <Input id="vatCredits" name="vatCredits" inputMode="decimal" defaultValue={credits === "" ? "0,00" : credits} className="mt-2" />
        </label>
        <Button type="submit" className="bg-sage text-white hover:bg-sage-ink">
          {t.submit}
        </Button>
      </form>
      {message ? (
        <p className="mt-4 text-sm leading-6 text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {estimate ? (
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-sm font-medium text-muted">
            {t.estimateLine(estimate.period.quarter, formatDate(estimate.period.from, language), formatDate(estimate.period.to, language))}
          </p>
          <p className="mt-2 text-2xl font-semibold text-navy">
            {t.meaning[estimate.meaning]}: <span className="tabular-nums">{money(estimate.boxes["71"])}</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-ink">
            {t.counts(estimate.counts.used, estimate.counts.missingDetails, estimate.counts.otherCurrency, money(estimate.receiptsWithoutVatMinor))}
          </p>
          <ul className="mt-4 space-y-1 text-sm leading-6 text-ink">
            {modelo303BoxOrder.map((box) => (
              <li key={box} className="flex justify-between gap-4">
                <span>
                  <span className="font-semibold text-navy">
                    {t.box} {box}
                  </span>{" "}
                  · {t.boxLabels[box]}
                </span>
                <span className="font-semibold text-navy tabular-nums">{money(estimate.boxes[box])}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-lg font-semibold text-navy">{t.assumptions}</h3>
          {t.englishOnly ? <p className="mt-1 text-sm text-muted">{t.englishOnly}</p> : null}
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
            {estimate.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <h3 className="mt-5 text-lg font-semibold text-navy">{t.rules}</h3>
          <ul className="mt-2 space-y-1 text-sm leading-6 text-ink">
            {estimate.rules.map((rule) => (
              <li key={rule.id}>
                {rule.id} · {t.version} {rule.version} · {rule.status}
              </li>
            ))}
            {estimate.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} className="underline decoration-line underline-offset-4" rel="noreferrer" target="_blank">
                  {source.title}
                </a>{" "}
                · {source.publisher} · {t.consulted} {formatDate(source.consultedOn, language)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
    </section>
  );
}
