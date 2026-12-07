import { FilingChecksCard } from "@/features/taxes/components/FilingChecksCard";
import type { DeductionChecks } from "@/features/taxes/deduction-checks";
import type { ReceiptLinkCheck } from "@/features/taxes/filing-checks";
import { explainBox } from "@/features/taxes/box-explanations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { modelo303BoxOrder, modelo303Quarters, type Modelo303Estimate } from "@/features/taxes/modelo303";
import { aeatText } from "@/lib/i18n/aeat";
import { translateLine } from "@/lib/i18n/assumptions";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { ImportGuideLink } from "@/features/guides/components/ImportGuideLink";
import { uiLocale } from "@/lib/i18n/locale";
import { taxesText } from "@/lib/i18n/taxes";

/** A plain GET form, so the estimate works without client code. Nothing is saved. */
export function Modelo303Card({
  quarter,
  credits,
  estimate,
  message,
  locale,
  checks = null,
  links = null,
  fileError = null,
  demo = false,
}: {
  quarter: number | null;
  credits: string;
  estimate: Modelo303Estimate | null;
  message: string | null;
  locale: string;
  /** The expense checks of the same period, when they were read. */
  checks?: DeductionChecks | null;
  /** Receipts of the quarter that belong to no issued invoice. */
  links?: ReceiptLinkCheck | null;
  fileError?: "taxid" | "name" | "input" | "read" | "plan" | null;
  /** True on the public demo: the quarter form and the AEAT file need an account, so they are left out. */
  demo?: boolean;
}) {
  const language = uiLocale(locale);
  const t = taxesText[language].m303;
  const a = aeatText[language];
  const money = (minor: number) => formatMoney(minor, "EUR", language);
  return (
    <section id="modelo-303" className="scroll-mt-6">
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">Modelo 303</h2>
      <p className="mt-2 text-sm leading-6 text-ink">
        {t.intro}
      </p>
      {demo ? null : (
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
        <Button type="submit">
          {t.submit}
        </Button>
      </form>
      )}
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
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink">
            {modelo303BoxOrder.map((box) => {
              const explanation = explainBox(box, language);
              const rule = estimate.rules.find((item) => item.id === explanation.ruleId) ?? estimate.rules[0];
              const source = rule?.sources[0];
              return (
                <li key={box} className="rounded-card border border-line bg-surface">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-3 py-2 marker:hidden">
                      <span>
                        <span className="font-semibold text-navy">
                          {t.box} {box}
                        </span>{" "}
                        · {t.boxLabels[box]}
                      </span>
                      <span className="shrink-0 font-semibold text-navy tabular-nums">{money(estimate.boxes[box])}</span>
                    </summary>
                    <div className="border-t border-line px-3 py-3 text-sm leading-6 text-muted">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-action">{t.why}</p>
                      <p className="mt-1 text-ink">{explanation.from}</p>
                      {rule ? (
                        <p className="mt-2">
                          {t.ruleLabel}: {rule.id} · {t.version} {rule.version}
                          {source ? (
                            <>
                              {" · "}
                              <a href={source.url} rel="noopener noreferrer" className="font-semibold text-brand-action underline decoration-line underline-offset-4">
                                {source.publisher}
                              </a>
                            </>
                          ) : null}
                        </p>
                      ) : null}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
          <h3 className="mt-5 text-lg font-semibold text-navy">{t.assumptions}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
            {estimate.assumptions.map((line) => (
              <li key={line}>{translateLine(line, language)}</li>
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
      {estimate ? (
        <div id="aeat-file" className="mt-6 scroll-mt-6 border-t border-line pt-5">
          <div className="mb-5">
            <FilingChecksCard estimate={estimate} deduction={checks} links={links} locale={language} />
          </div>
          {demo ? null : (
          <>
          <h3 className="text-lg font-semibold text-navy">{a.title}</h3>
          <p className="mt-2 text-sm leading-6 text-ink">{a.intro}</p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-6 text-ink">
            {a.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-3 text-sm leading-6 text-muted">{a.choices}</p>
          {estimate.counts.missingDetails > 0 ? <p className="mt-3 text-sm leading-6 text-coral-ink">{a.missing(estimate.counts.missingDetails)}</p> : null}
          {fileError ? (
            <p className="mt-3 text-sm leading-6 text-danger" role="alert">
              {a.errors[fileError]}
            </p>
          ) : null}
          <form method="post" action="/api/aeat/modelo-303" className="mt-4 grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="quarter" value={estimate.period.quarter} />
            <input type="hidden" name="credits" value={credits === "" ? "0" : credits} />
            <label className="block text-sm font-medium text-navy" htmlFor="aeatTaxId">
              {a.taxId}
              <Input id="aeatTaxId" name="taxId" required maxLength={12} autoComplete="off" spellCheck={false} aria-describedby="aeatTaxId-hint" className="mt-2" />
              <span id="aeatTaxId-hint" className="mt-1 block text-sm font-normal text-muted">
                {a.taxIdHint}
              </span>
            </label>
            <label className="block text-sm font-medium text-navy" htmlFor="aeatName">
              {a.name}
              <Input id="aeatName" name="name" required maxLength={80} autoComplete="off" aria-describedby="aeatName-hint" className="mt-2" />
              <span id="aeatName-hint" className="mt-1 block text-sm font-normal text-muted">
                {a.nameHint}
              </span>
            </label>
            <div className="sm:col-span-2">
              <p className="text-sm leading-6 text-muted">{a.privacy}</p>
              <Button type="submit" className="mt-3">
                {a.download}
              </Button>
              <ImportGuideLink locale={uiLocale(locale)} />
            </div>
          </form>
          </>
          )}
        </div>
      ) : null}
    </Card>
    </section>
  );
}
