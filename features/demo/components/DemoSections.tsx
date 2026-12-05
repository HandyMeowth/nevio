import { RetaOverview } from "@/features/social-security/components/RetaOverview";
import { retaFromMovements, retaScale } from "@/features/social-security/overview";
import { retaOverviewText } from "@/lib/i18n/reta-overview";
import { socialText } from "@/lib/i18n/social";
import { TaxesOverview } from "@/features/taxes/components/TaxesOverview";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { defaultModelo130, quarterDueOn } from "@/features/taxes/overview";
import { taxOverviewText } from "@/lib/i18n/tax-overview";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { summarizeYear } from "@/features/activity/monthly";
import { YearGlance } from "@/features/dashboard/components/YearGlance";
import { DemoChat } from "@/features/demo/components/DemoChat";
import { demoCategoryLines, demoInvoices, demoMovements, demoQuarterRows, demoSnapshot, type DemoMovement } from "@/features/demo/sample";
import { summarizeBusinessTotals } from "@/features/finance/business-totals";
import { ReviewQueueCard } from "@/features/finance/components/ReviewQueueCard";
import { BusinessTotalsCard } from "@/features/finance/components/BusinessTotalsCard";
import { summarizeBusinessInvoices } from "@/features/finance/invoice-amounts";
import { InvoiceTotalsCard } from "@/features/invoices/components/InvoiceTotalsCard";
import { invoiceTotals } from "@/features/invoices/totals";
import { resolvePeriod } from "@/features/finance/periods";
import { totalsByCurrency } from "@/features/finance/totals";
import { PersonalizedOverview } from "@/features/dashboard/components/PersonalizedOverview";
import { minorToDecimal } from "@/features/finance/money";
import { estimateModelo130PublicAction, estimateRetaPublicAction } from "@/features/calculators/actions";
import { MultiActivityNote } from "@/features/social-security/components/MultiActivityNote";
import { ReducedContributionNote } from "@/features/social-security/components/ReducedContributionNote";
import { RetaForm } from "@/features/social-security/components/RetaForm";
import { filingSourceNotes, upcomingDeadlines } from "@/features/taxes/calendar";
import { AnnualReturnCard } from "@/features/taxes/components/AnnualReturnCard";
import { DeductionChecksCard } from "@/features/taxes/components/DeductionChecksCard";
import { FilingCalendar } from "@/features/taxes/components/FilingCalendar";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { Modelo303Card } from "@/features/taxes/components/Modelo303Card";
import { SetAsideCard } from "@/features/taxes/components/SetAsideCard";
import { deductionChecks } from "@/features/taxes/deduction-checks";
import { estimateModelo303, isModelo303Quarter, modelo303Period } from "@/features/taxes/modelo303";
import { suggestModelo130 } from "@/features/taxes/modelo130-suggestion";
import { estimateSetAside, setAsidePeriods } from "@/features/taxes/set-aside";
import { activityText } from "@/lib/i18n/activity";
import { copilotText } from "@/lib/i18n/copilot";
import { documentsText } from "@/lib/i18n/documents";
import { settingsText } from "@/lib/i18n/settings";
import { demoText } from "@/lib/i18n/demo";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";

type Props = { locale: UiLocale; today: string };

function business(rows: readonly DemoMovement[]) {
  return rows.filter((row) => row.activityScope === "business");
}

export function DemoActivity({ locale, today }: Props) {
  const t = activityText[locale];
  const rows = demoMovements(today);
  const year = summarizeYear(rows, 2026)?.find((item) => item.currency === "EUR") ?? null;
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  return (
    <div className="space-y-6">
      <YearGlance locale={locale} year={2026} today={today} activity={year} deadlines={upcomingDeadlines(today)} />
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-navy">{t.monthsTitle("EUR")}</h2>
        <div className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>{t.month}</Th>
                <Th numeric>{t.income}</Th>
                <Th numeric>{t.expenses}</Th>
                <Th numeric>{t.net}</Th>
              </tr>
            </thead>
            <tbody>
              {(year?.months ?? []).map((month) => (
                <tr key={month.month}>
                  <Td>{t.months[month.month - 1]}</Td>
                  <Td numeric>{money(month.incomeMinor)}</Td>
                  <Td numeric>{money(month.expensesMinor)}</Td>
                  <Td numeric>{money(month.incomeMinor - month.expensesMinor)}</Td>
                </tr>
              ))}
              {year ? (
                <tr className="font-semibold text-navy">
                  <Td>{t.total}</Td>
                  <Td numeric>{money(year.total.incomeMinor)}</Td>
                  <Td numeric>{money(year.total.expensesMinor)}</Td>
                  <Td numeric>{money(year.total.incomeMinor - year.total.expensesMinor)}</Td>
                </tr>
              ) : null}
            </tbody>
          </Table>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted">{t.note}</p>
      </Card>
    </div>
  );
}

export function DemoTransactions({ locale, today }: Props) {
  const all = transactionsText[locale];
  const t = all.page;
  // Newest first, as the signed-in list orders them.
  const rows = demoQuarterRows(today)
    .slice()
    .sort((left, right) => (left.bookingDate === right.bookingDate ? 0 : left.bookingDate < right.bookingDate ? 1 : -1));
  const year = demoMovements(today);
  const queue = {
    uncategorized: year.filter((row) => row.category === "uncategorized").length,
    unreviewed: year.filter((row) => row.activityScope === "unreviewed").length,
    missingVat: year.filter((row) => row.activityScope === "business" && row.vatTreatment === null).length,
  };
  return (
    <div className="space-y-6">
      <ReviewQueueCard queue={queue} locale={locale} interactive={false} />
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-navy">{t.listTitle}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.showing(1, rows.length, rows.length)}</p>
        <div className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>{t.thDate}</Th>
                <Th>{t.thDescription}</Th>
                <Th>{t.category}</Th>
                <Th>{t.activity}</Th>
                <Th numeric>{t.thAmount}</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row.bookingDate}-${index}`}>
                  <Td nowrap>{formatDate(row.bookingDate, locale)}</Td>
                  <Td>
                    <span className="font-medium text-navy">{row.description}</span>
                    {row.vatTreatment && row.vatTreatment !== "no_vat" ? (
                      <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 text-xs font-semibold text-navy">
                        {all.vat[row.vatTreatment as keyof typeof all.vat]}
                      </span>
                    ) : null}
                    {row.withholdingPercent ? (
                      <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 text-xs font-semibold text-navy">-{row.withholdingPercent}%</span>
                    ) : null}
                  </Td>
                  <Td>{all.categories[row.category] ?? row.category}</Td>
                  <Td>{all.scopes[row.activityScope]}</Td>
                  <Td numeric>{formatMoney(row.amountMinor, row.currency, locale)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

export function DemoInvoices({ locale, today }: Props) {
  const t = invoicesText[locale];
  const rows = demoInvoices(today);
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const totals = invoiceTotals(
    rows.map((invoice) => ({ issueDate: invoice.issuedOn, payableMinor: invoice.totalMinor, paid: invoice.paidOn !== null, rectifying: false })),
    2026,
  );
  return (
    <div className="space-y-6">
      <InvoiceTotalsCard totals={totals} locale={locale} />
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-navy">{t.listTitle}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.notVerifactu}</p>
        <div className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>{t.thNumber}</Th>
                <Th>{t.thDate}</Th>
                <Th>{t.thClient}</Th>
                <Th numeric>{t.thTotal}</Th>
                <Th numeric>{t.thPayable}</Th>
                <Th>{t.payments.thStatus}</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((invoice) => (
                <tr key={invoice.number}>
                  <Td>{invoice.number}</Td>
                  <Td nowrap>{formatDate(invoice.issuedOn, locale)}</Td>
                  <Td>{invoice.client}</Td>
                  <Td numeric>{money(invoice.baseMinor + invoice.vatMinor)}</Td>
                  <Td numeric>{money(invoice.totalMinor)}</Td>
                  <Td>{invoice.paidOn ? t.payments.paid(formatDate(invoice.paidOn, locale)) : t.payments.pending}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

export function DemoTaxes({ locale, today }: Props) {
  const rows = business(demoMovements(today));
  const quarter = Number(today.slice(5, 7)) <= 3 ? 1 : Number(today.slice(5, 7)) <= 6 ? 2 : Number(today.slice(5, 7)) <= 9 ? 3 : 4;
  const period = isModelo303Quarter(quarter) ? modelo303Period(quarter) : null;
  const quarterRows = period ? rows.filter((row) => row.bookingDate >= period.from && row.bookingDate <= period.to) : [];
  const vat = isModelo303Quarter(quarter)
    ? estimateModelo303({ year: 2026, quarter, rows: quarterRows, earlierCreditsMinor: 0, calculatedOn: today })
    : null;
  const expenses = quarterRows
    .filter((row) => row.amountMinor < 0 && row.vatTreatment !== null && row.vatTreatment !== "no_vat")
    .map((row, index) => ({ category: row.category, hasDocument: index !== 0 }));
  const checks = period ? deductionChecks(expenses, period.to) : null;
  const suggestion = suggestModelo130(rows);
  const unreviewed = demoMovements(today).filter((row) => row.activityScope === "unreviewed").length;
  const totals = summarizeBusinessTotals(demoCategoryLines(rows, { businessOnly: true }), unreviewed);
  const invoices = summarizeBusinessInvoices(rows);
  const o = taxOverviewText[locale];
  return (
    <div className="space-y-6">
      <TaxesOverview
        locale={locale}
        today={today}
        year={2026}
        quarter={quarter}
        dueOn={quarterDueOn(2026, quarter)}
        calendarHref="/demo/calendario"
        m130={defaultModelo130(suggestion, quarter, today)}
        m303={vat && vat.ok ? vat.estimate : null}
      />
      {checks && checks.expenses > 0 && period && isModelo303Quarter(quarter) ? (
        <DeductionChecksCard checks={checks} period={period} quarter={quarter} locale={locale} />
      ) : null}
      <DetailsSection id="detalle-130" title={o.details130} hint={o.detailsHint}>
      <Modelo130Form
        locale={locale}
        estimateAction={estimateModelo130PublicAction}
        suggestion={
          suggestion && suggestion.counts.used > 0
            ? {
                income: minorToDecimal(suggestion.incomeMinor),
                expenses: minorToDecimal(suggestion.expensesMinor),
                withholdings: minorToDecimal(suggestion.withholdingsMinor),
                used: suggestion.counts.used,
                missingDetails: suggestion.counts.missingDetails,
                otherLabel: suggestion.counts.otherLabel,
                otherCurrency: suggestion.counts.otherCurrency,
              }
            : null
        }
        // The demo never offers the AEAT file: a value here, even empty, keeps that section out.
        afterEstimate={null}
      />
      </DetailsSection>
      <DetailsSection id="detalle-303" title={o.details303} hint={o.detailsHint}>
      <Modelo303Card
        quarter={isModelo303Quarter(quarter) ? quarter : null}
        credits="0,00"
        estimate={vat && vat.ok ? vat.estimate : null}
        message={vat && !vat.ok ? vat.message : null}
        locale={locale}
        checks={checks}
        demo
      />
      </DetailsSection>
      <DetailsSection id="detalle-movimientos" title={o.detailsTotals} hint={o.detailsHint}>
        <BusinessTotalsCard summary={totals} invoices={invoices} message={null} locale={locale} />
      </DetailsSection>
      <AnnualReturnCard year={2026} onDate={today} suggestion={suggestion} locale={locale} />
    </div>
  );
}

export function DemoSocialSecurity({ locale, today }: Props) {
  const reta = retaFromMovements(suggestModelo130(business(demoMovements(today))), today);
  const o = retaOverviewText[locale];
  return (
    <div className="space-y-6">
      <RetaOverview locale={locale} estimate={reta} scale={reta ? retaScale(reta.steps.totalRateHundredthsOfPercent) : []} />
      <ReducedContributionNote locale={locale} onDate={today} />
      <MultiActivityNote locale={locale} onDate={today} />
      <DetailsSection id="detalle-reta" title={o.detailsForm} hint={o.detailsFormHint}>
        <RetaForm locale={locale} estimateAction={estimateRetaPublicAction} />
      </DetailsSection>
      <DetailsSection id="antes-reta" title={o.detailsBefore}>
        <ul className="list-disc space-y-2 py-2 pl-8 text-sm leading-6 text-ink">
          {socialText[locale].reta.before.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </DetailsSection>
    </div>
  );
}

export function DemoCalendar({ locale, today }: Props) {
  return (
    <div className="space-y-6">
      <FilingCalendar selfEmployed showHeader={false} today={today} deadlines={upcomingDeadlines(today)} sources={filingSourceNotes()} locale={locale} />
    </div>
  );
}

export function DemoOverview({ locale, today }: Props) {
  const rows = demoMovements(today);
  const periods = setAsidePeriods(today);
  const setAside = periods
    ? estimateSetAside({
        today,
        quarterRows: business(rows).filter((row) => row.bookingDate >= periods.quarterPeriod.from && row.bookingDate <= periods.quarterPeriod.to),
        yearRows: business(rows),
      })
    : null;
  const activity = summarizeYear(rows, 2026)?.find((item) => item.currency === "EUR") ?? null;
  const t = demoText[locale];
  // The same period and the same totals the signed-in overview builds, over Ana's movements.
  const period = resolvePeriod({ preset: "this-year", timeZone: "Europe/Madrid", now: new Date() });
  const inPeriod = rows.filter((row) => (!period.from || row.bookingDate >= period.from) && (!period.to || row.bookingDate <= period.to));
  const totals = totalsByCurrency(demoCategoryLines(inPeriod)) ?? [];
  return (
    <>
      <PersonalizedOverview
        snapshot={demoSnapshot(locale)}
        period={period}
        totals={totals}
        totalsMessage={null}
        done={["profile", "professional", "transactions", "documents", "taxes", "copilot"]}
        highlight={
          <>
            <YearGlance locale={locale} year={2026} today={today} activity={activity} deadlines={upcomingDeadlines(today)} />
            <SetAsideCard estimate={setAside} message={null} locale={locale} />
          </>
        }
      />
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-navy">{t.tourTitle}</h2>
        <p className="mt-2 text-sm leading-6 text-ink">{t.tour}</p>
        <p className="mt-3 text-sm leading-6 text-muted">
          <Link href="/demo/impuestos" className="font-semibold text-navy underline decoration-line underline-offset-4">
            Modelo 130 · Modelo 303
          </Link>
        </p>
      </Card>
    </>
  );
}

export function DemoDocuments({ locale }: Props) {
  const t = documentsText[locale];
  const d = demoText[locale];
  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-navy">{d.docs.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.intro}</p>
        <div className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>{t.thFile}</Th>
                <Th>{t.thAdded}</Th>
                <Th>{t.thTransaction}</Th>
              </tr>
            </thead>
            <tbody>
              {d.docs.rows.map((row) => (
                <tr key={row.file}>
                  <Td>{row.file}</Td>
                  <Td nowrap>{formatDate(row.added, locale)}</Td>
                  <Td>{row.attached === "" ? <span className="text-muted">{t.notAttached}</span> : row.attached}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

export function DemoCopilot({ locale, today }: Props) {
  const t = copilotText[locale];
  const d = demoText[locale];
  const rows = business(demoMovements(today));
  const periods = setAsidePeriods(today);
  const setAside = periods
    ? estimateSetAside({
        today,
        quarterRows: rows.filter((row) => row.bookingDate >= periods.quarterPeriod.from && row.bookingDate <= periods.quarterPeriod.to),
        yearRows: rows,
      })
    : null;
  const due = upcomingDeadlines(today)[0] ?? null;
  const year = summarizeYear(demoMovements(today), 2026)?.find((item) => item.currency === "EUR") ?? null;
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  // Every figure below is the one the panel shows on its own screens: the chat quotes, it never computes.
  const turns = d.chat.turns({
    vat: setAside ? money(setAside.vatMinor) : "—",
    incomeTax: setAside ? money(setAside.incomeTaxMinor) : "—",
    total: setAside ? money(setAside.totalMinor) : "—",
    dueOn: due ? formatDate(due.dueOn, locale) : "—",
    model: due ? due.model : "130",
    income: year ? money(year.total.incomeMinor) : "—",
    expenses: year ? money(Math.abs(year.total.expensesMinor)) : "—",
  });

  return (
    <div className="space-y-6">
      <DemoChat turns={turns} locale={locale} />
      <p className="text-sm leading-6 text-muted">{t.answerNote}</p>
    </div>
  );
}

export function DemoSettings({ locale }: Props) {
  const t = settingsText[locale];
  const d = demoText[locale];
  const snapshot = demoSnapshot(locale);
  const lines: readonly [string, string][] = [
    [d.fields.name, snapshot.profile.displayName],
    [d.fields.language, locale === "es" ? "Español" : "English"],
    [d.fields.country, "España"],
    [d.fields.timezone, snapshot.profile.timezone],
    [d.fields.plan, d.planValue],
  ];
  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-navy">{t.profile.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.profile.lede}</p>
        <dl className="mt-4 divide-y divide-line text-sm leading-6">
          {lines.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2">
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium text-navy">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
