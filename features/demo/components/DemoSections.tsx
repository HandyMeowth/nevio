import { RetaOverview } from "@/features/social-security/components/RetaOverview";
import { retaFromMovements, retaScale } from "@/features/social-security/overview";
import { retaOverviewText } from "@/lib/i18n/reta-overview";
import { socialText } from "@/lib/i18n/social";
import { demoBase, demoHref, demoNavHrefs } from "@/features/demo/modules";
import { productModules } from "@/lib/modules";
import { Select } from "@/components/ui/select";
import { shellText } from "@/lib/i18n/shell";
import { DocumentCards } from "@/features/documents/components/DocumentCards";
import { ProfileCard } from "@/features/settings/components/ProfileCard";
import { TransactionList } from "@/features/finance/components/TransactionList";
import { PpesPlans } from "@/features/retirement/components/PpesPlans";
import { RetirementNotes } from "@/features/retirement/components/RetirementNotes";
import { RetirementPlanner } from "@/features/retirement/components/RetirementPlanner";
import { retirementProps } from "@/features/retirement/props";
import { retirementText } from "@/lib/i18n/retirement";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";
import { WithholdingsCard } from "@/features/taxes/components/WithholdingsCard";
import { quarterWithholdings } from "@/features/taxes/withholdings";
import { withholdingsText } from "@/lib/i18n/withholdings";
import { Modelo349Card } from "@/features/taxes/components/Modelo349Card";
import { modelo349Summary } from "@/features/taxes/modelo349";
import { modelo349Text } from "@/lib/i18n/modelo349";
import { Modelo390Card } from "@/features/taxes/components/Modelo390Card";
import { LibrosRegistroCard } from "@/features/taxes/components/LibrosRegistroCard";
import { RecordsCard } from "@/features/invoices/components/RecordsCard";
import { buildAltaChain, checkChain } from "@/features/invoices/records";
import { receivedRows } from "@/features/taxes/aeat/libros-registro";
import { librosText } from "@/lib/i18n/libros";
import { annualVatSummary, yearOfModelo303 } from "@/features/taxes/modelo390";
import { modelo390Text } from "@/lib/i18n/modelo390";
import { SavingsScreen } from "@/features/savings/components/SavingsScreen";
import { yearEndBase } from "@/features/savings/year-end";
import { savingsOpportunities } from "@/features/savings/opportunities";
import { regionalCreditsView, savingsWithRegionalList } from "@/features/savings/regional";
import { householdOfRecords } from "@/features/taxes/household";
import { InvoiceList } from "@/features/invoices/components/InvoiceList";
import { ReviewAsk } from "@/features/reviews/components/ReviewAsk";
import { reviewAskDue } from "@/features/reviews/review-link";
import { GestorCard } from "@/features/gestor/components/GestorCard";
import { emptyAnnualEntries } from "@/features/profile/annual-entries";
import { QuickActions } from "@/features/mobile/components/QuickActions";
import { PhotoCapture } from "@/features/mobile/components/PhotoCapture";
import { InstallApp } from "@/features/mobile/components/InstallApp";
import { GestorShareCard } from "@/features/gestor/components/GestorShareCard";
import { PushToggle } from "@/features/push/components/PushToggle";
import { DemoTransactionBrowser } from "@/features/demo/components/DemoTransactionBrowser";
import { buildSuggestionContext, suggestMovement, type MovementSuggestion } from "@/features/finance/suggestions";
import { ActivityYearView } from "@/features/activity/components/ActivityYearView";
import { TaxesOverview } from "@/features/taxes/components/TaxesOverview";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { defaultModelo130, quarterDueOn } from "@/features/taxes/overview";
import { taxOverviewText } from "@/lib/i18n/tax-overview";
import { summarizeYear } from "@/features/activity/monthly";
import { YearGlance } from "@/features/dashboard/components/YearGlance";
import { DemoChat, type ChatTurn } from "@/features/demo/components/DemoChat";
import { demoCategoryLines, demoInvoices, demoMovements, demoQuarterRows, demoSnapshot, type DemoMovement } from "@/features/demo/sample";
import { summarizeBusinessTotals } from "@/features/finance/business-totals";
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
import { deadlinesForYear, filingSourceNotes, upcomingDeadlines } from "@/features/taxes/calendar";
import { dossierReadme } from "@/features/taxes/dossier";
import { relevantFilingModels } from "@/features/reminders/relevance";
import { RentaCard } from "@/features/taxes/components/RentaCard";
import type { StoredTaxSituation } from "@/features/profile/services/tax-situation-store";
import { AnnualReturnCard } from "@/features/taxes/components/AnnualReturnCard";
import { DeductionChecksCard } from "@/features/taxes/components/DeductionChecksCard";
import { FilingCalendar } from "@/features/taxes/components/FilingCalendar";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { Modelo303Card } from "@/features/taxes/components/Modelo303Card";
import { SetAsideCard } from "@/features/taxes/components/SetAsideCard";
import { MoneyShortcuts } from "@/features/dashboard/components/MoneyShortcuts";
import { SavingsGlance } from "@/features/savings/components/SavingsGlance";
import { deductionChecks } from "@/features/taxes/deduction-checks";
import { estimateModelo303, isModelo303Quarter, modelo303Period } from "@/features/taxes/modelo303";
import { suggestModelo130 } from "@/features/taxes/modelo130-suggestion";
import { estimateSetAside, setAsidePeriods } from "@/features/taxes/set-aside";
import { activityText } from "@/lib/i18n/activity";
import { copilotText } from "@/lib/i18n/copilot";
import { documentsText } from "@/lib/i18n/documents";
import { demoText } from "@/lib/i18n/demo";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { readMailConfig } from "@/features/mail/services/google";
import { MissingInvoicesCard } from "@/features/documents/components/MissingInvoicesCard";
import { missingInvoices } from "@/features/documents/missing-invoices";
import { HaciendaViewCard } from "@/features/taxes/components/HaciendaViewCard";
import { haciendaViewText } from "@/lib/i18n/hacienda-view";
import { checksText } from "@/lib/i18n/checks";
import { annualReturnRegistry, annualReturnSubject } from "@/features/taxes/rules/es/annual-return";
import { haciendaView } from "@/features/taxes/hacienda-view";
import { FilingChoiceCard } from "@/features/taxes/components/FilingChoiceCard";
import { invoicesText } from "@/lib/i18n/invoices";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";

type Props = { locale: UiLocale; today: string };

/** Ana's tax situation, as the tax situation screen would store it: Madrid, born in 1992, alone, simplified modality. */
/**
 * What Ana stated for the year. Her instalments are zero, and that follows from her own movements:
 * her clients withheld 4.470 EUR against a cumulative Modelo 130 of 101,25 EUR, so every quarter
 * came out negative and she paid nothing. A figure was once written here instead, which made the
 * Modelo 130 card ("assuming you paid nothing in quarters 1 to 3") and the Renta card below it
 * state two different things about the same person on the same screen.
 */
const demoAnnualEntries = {
  ...emptyAnnualEntries(2026),
  instalmentsMinor: 0,
  employmentNetMinor: null,
  employmentGrossMinor: null,
  employmentWithholdingsMinor: null,
  savingsBaseMinor: null,
  savingsWithholdingsMinor: null,
};

const demoTaxSituation = {
  community: "MD",
  taxpayer: { birthYear: 1992, disability: "none", needsAssistance: false },
  members: [],
  simplifiedModality: true,
} as const satisfies StoredTaxSituation;

/** The returns Ana files, from her movements, the way the app works them out. Her invoices go to Spanish clients only. */
function demoModels(today: string) {
  return relevantFilingModels({ businessRows: business(demoMovements(today)), invoices: [] });
}

function business(rows: readonly DemoMovement[]) {
  return rows.filter((row) => row.activityScope === "business");
}

export function DemoActivity({ locale, today }: Props) {
  const year = summarizeYear(demoMovements(today), 2026) ?? [];
  const t = activityText[locale];
  return (
    <div className="space-y-6">
      {/* The same year picker as the app. Ana only has 2026. */}
      <form method="get" action={`${demoBase(locale)}/actividad`} className="flex flex-wrap items-end gap-3">
        <label className="block text-sm font-medium text-navy" htmlFor="year">
          {t.year}
          <Select id="year" name="year" defaultValue="2026" className="mt-2 w-32">
            <option value="2026">2026</option>
          </Select>
        </label>
      </form>
      {year.map((item) => (
        <ActivityYearView key={item.currency} item={item} locale={locale} categories={transactionsText[locale].categories} />
      ))}
    </div>
  );
}

export function DemoTransactions({ locale, today }: Props) {
  // Newest first, as the signed-in list orders them.
  const rows = demoQuarterRows(today)
    .slice()
    .sort((left, right) => (left.bookingDate === right.bookingDate ? 0 : left.bookingDate < right.bookingDate ? 1 : -1));
  // The proposals come from the same rules as the app, learning from the year's sorted movements.
  const context = buildSuggestionContext(
    demoMovements(today).flatMap((row) =>
      row.activityScope === "unreviewed"
        ? []
        : [{ accountId: "demo", description: row.description, amountMinor: row.amountMinor, category: row.category, activityScope: row.activityScope, vatTreatment: row.vatTreatment, withholdingPercent: row.withholdingPercent }],
    ),
  );
  const items = rows.map((row, index) => ({
    id: `${row.bookingDate}-${index}`,
    bookingDate: row.bookingDate,
    description: row.description,
    category: row.category,
    activityScope: row.activityScope,
    vatTreatment: row.vatTreatment,
    withholdingPercent: row.withholdingPercent,
    amountMinor: row.amountMinor,
    currency: row.currency,
  }));
  const suggestions: Record<string, MovementSuggestion> = {};
  for (const item of items) {
    const suggestion = suggestMovement({ ...item, accountId: "demo" }, context);
    if (suggestion) {
      suggestions[item.id] = suggestion;
    }
  }
  return <DemoTransactionBrowser locale={locale} items={items} suggestions={suggestions} />;
}

export function DemoInvoices({ locale, today }: Props) {
  const t = invoicesText[locale];
  const rows = demoInvoices(today);
  const totals = invoiceTotals(
    rows.map((invoice) => ({ issueDate: invoice.issuedOn, payableMinor: invoice.totalMinor, paid: invoice.paidOn !== null, rectifying: false })),
    2026,
  );
  return (
    <div className="space-y-6">
      <InvoiceForm
        locale={locale}
        today={today}
        demo
        // Estudio Marina, not Nordic Studio: the Swedish client bears no Spanish withholding, so
        // a form showing one would contradict the invoice listed right below it.
        clients={[{ id: "estudio-marina", label: "Estudio Marina SL" }]}
        template={{
          clientId: "estudio-marina",
          withholdingPercent: 15,
          legalNote: "",
          lines: [{ description: "Consultoría de producto, octubre", quantity: "1", unitPrice: "2400,00", vatTreatment: "rate_21" }],
        }}
      />
      <div className="rounded-control bg-brand-soft px-3 py-3 text-sm leading-6 text-navy">
        <p className="font-semibold">{t.devengo.title}</p>
        <p className="mt-1">{t.devengo.body}</p>
      </div>
      <InvoiceTotalsCard totals={totals} locale={locale} />
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-navy">{t.listTitle}</h2>
        <InvoiceList
          locale={locale}
          today={today}
          items={rows.map((invoice) => ({
            id: invoice.number,
            number: invoice.number,
            issueDate: invoice.issuedOn,
            client: invoice.client,
            totalMinor: invoice.baseMinor + invoice.vatMinor,
            payableMinor: invoice.totalMinor,
            status: invoice.paidOn ? { kind: "paid" as const, on: invoice.paidOn } : { kind: "pending" as const },
          }))}
        />
      </section>
      {/* Ana's invoices, chained the way the database chains them in the app. */}
      <RecordsCard
        locale={locale}
        check={checkChain(
          buildAltaChain(
            [...rows]
              .sort((a, b) => a.issuedOn.localeCompare(b.issuedOn))
              .map((invoice) => ({
                issuerTaxId: "12345678Z",
                seriesNumber: invoice.number,
                issueDate: invoice.issuedOn,
                invoiceType: "F1",
                vatMinor: invoice.vatMinor,
                totalMinor: invoice.baseMinor + invoice.vatMinor,
                generatedAt: `${invoice.issuedOn}T10:00:00${Number(invoice.issuedOn.slice(5, 7)) >= 4 && Number(invoice.issuedOn.slice(5, 7)) <= 10 ? "+02:00" : "+01:00"}`,
              })),
          ),
        )}
      />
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
  const taxView = haciendaView({
      year: 2026,
      invoices: demoInvoices(today).map((invoice) => ({ client: invoice.client, clientTaxId: "", issueDate: invoice.issuedOn, baseMinor: invoice.baseMinor, vatMinor: invoice.vatMinor, withholdingMinor: invoice.withholdingMinor, intraEu: false })),
      ownIncomeMinor: suggestion ? suggestion.incomeMinor : null,
      ownWithholdingsMinor: null,
      expensesWithoutDocument: checks?.withoutDocument ?? 0,
    });
  return (
    <div className="space-y-6">
      <TaxesOverview
        locale={locale}
        today={today}
        year={2026}
        quarter={quarter}
        dueOn={quarterDueOn(2026, quarter)}
        calendarHref={`${demoBase(locale)}/calendario`}
        m130={defaultModelo130(suggestion, quarter, today, demoTaxSituation.simplifiedModality)}
        m303={vat && vat.ok ? vat.estimate : null}
      />
      <FilingChoiceCard locale={locale} settingsHref={`${demoBase(locale)}/ajustes`} />
      <DetailsSection
        id="hacienda" repeatsTitle
        title={haciendaViewText[locale].title}
        hint={taxView.checks.length === 0 ? haciendaViewText[locale].allGood : haciendaViewText[locale].toCheck(taxView.checks.length)}
        defaultOpen={taxView.checks.length > 0}
      >
        <HaciendaViewCard locale={locale} view={taxView} />
      </DetailsSection>
      {checks && checks.expenses > 0 && period && isModelo303Quarter(quarter) ? (
        <DetailsSection
          id="antes-de-deducir" repeatsTitle
          title={checksText[locale].title(quarter)}
          hint={checks.withoutDocument > 0 ? checksText[locale].invoiceTitle(checks.withoutDocument) : o.detailsHint}
        >
          <DeductionChecksCard checks={checks} period={period} quarter={quarter} locale={locale} />
        </DetailsSection>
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
      <DetailsSection id="detalle-retenciones" title={withholdingsText[locale].section} hint={o.detailsHint}>
        <WithholdingsCard locale={locale} quarter={quarter} result={quarterWithholdings(rows, period ?? modelo303Period(4))} />
      </DetailsSection>
      <DetailsSection id="detalle-349" title={modelo349Text[locale].section} hint={o.detailsHint}>
        {/* Ana invoices Spanish clients only: the card says there is nothing to file, as it would in the app. */}
        <Modelo349Card locale={locale} quarter={quarter} summary={modelo349Summary([], period ?? modelo303Period(4))} />
      </DetailsSection>
      <DetailsSection id="detalle-390" title={modelo390Text[locale].section} hint={o.detailsHint}>
        <Modelo390Card
          locale={locale}
          summary={annualVatSummary(
            yearOfModelo303({
              calculatedOn: today,
              rowsOf: (q) => {
                const span = modelo303Period(q);
                return { rows: rows.filter((row) => row.bookingDate >= span.from && row.bookingDate <= span.to) };
              },
            }),
          )}
        />
      </DetailsSection>
      <DetailsSection id="detalle-libros" title={librosText[locale].section} hint={o.detailsHint}>
        {/* Ana's receipts carry no supplier yet: the card says so, as it would in the app. */}
        <LibrosRegistroCard
          locale={locale}
          quarter={quarter}
          demo
          dossierPreview={
            isModelo303Quarter(quarter)
              ? dossierReadme({
                  year: 2026,
                  quarter,
                  generatedOn: today,
                  booksFileName: `LibrosRegistro-2026-${quarter}T.xlsx`,
                  estimate303: vat && vat.ok ? vat.estimate : null,
                  summary349: modelo349Summary([], period ?? modelo303Period(4)),
                  invoices: demoInvoices(today).filter((invoice) => period && invoice.issuedOn >= period.from && invoice.issuedOn <= period.to),
                  dueOn: deadlinesForYear(2026, ["303"]).find((deadline) => deadline.period.quarter === quarter)?.dueOn ?? null,
                })
              : null
          }
          summary={(() => {
            const book = receivedRows(
              rows.map((row) => ({ ...row, supplierTaxId: null, supplierInvoiceNumber: null })),
              { type: "05", iae: "" },
              { from: "2026-01-01", to: "2026-12-31" },
            );
            return { invoiceLines: 0, payments: book.rows.length, missingSupplier: book.missingSupplier, missingVat: book.missingVat };
          })()}
        />
      </DetailsSection>
      <DetailsSection id="detalle-movimientos" title={o.detailsTotals} hint={o.detailsHint}>
        <BusinessTotalsCard summary={totals} invoices={invoices} message={null} locale={locale} />
      </DetailsSection>
      <RentaCard locale={locale} rows={business(demoMovements(today))} issued={{ baseMinor: 0, withholdingMinor: 0, invoices: 0 }} situation={demoTaxSituation} entries={demoAnnualEntries} loadError={null} demo />
      {annualReturnRegistry.applicable(annualReturnSubject, today) ? (
        <DetailsSection id="detalle-renta" repeatsTitle title={o.detailsAnnualReturn(2026)} hint={o.detailsAnnualReturnHint}>
          <AnnualReturnCard year={2026} onDate={today} suggestion={suggestion} locale={locale} />
        </DetailsSection>
      ) : null}
      <DetailsSection id="pedir-gestor" repeatsTitle title={o.detailsGestor}>
        <GestorCard locale={locale} demo />
      </DetailsSection>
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
      <FilingCalendar selfEmployed showHeader={false} today={today} deadlines={upcomingDeadlines(today, demoModels(today))} sources={filingSourceNotes(demoModels(today))} locale={locale} />
      <PushToggle locale={locale} publicKey="" demo />
    </div>
  );
}

/** Ana's phone card: the same one the overview shows on a phone. */
export function DemoQuickActions({ locale, today, always = false }: Props & { always?: boolean }) {
  const rows = demoMovements(today);
  return (
    <QuickActions
      locale={locale}
      today={today}
      deadline={upcomingDeadlines(today, demoModels(today))[0] ?? null}
      pending={rows.filter((row) => row.activityScope === "unreviewed" || row.category === "uncategorized").length}
      sortHref={demoHref("transactions", locale) ?? "/demo"}
      demo
      always={always}
    />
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
  // The same period and the same totals the signed-in overview builds, over Ana's movements.
  const period = resolvePeriod({ preset: "this-year", timeZone: "Europe/Madrid", now: new Date() });
  const inPeriod = rows.filter((row) => (!period.from || row.bookingDate >= period.from) && (!period.to || row.bookingDate <= period.to));
  const totals = totalsByCurrency(demoCategoryLines(inPeriod)) ?? [];
  return (
    <>
      <PersonalizedOverview
        snapshot={demoSnapshot(locale)}
        totals={totals}
        hrefs={demoNavHrefs(productModules.map((module) => module.id), locale)}
        totalsMessage={null}
        done={["profile", "professional", "transactions", "documents", "taxes", "copilot"]}
        highlight={
          <>
            <DemoQuickActions locale={locale} today={today} />
            <SetAsideCard estimate={setAside} message={null} locale={locale} />
            <SavingsGlance locale={locale} {...demoGlance(locale, today)} href={demoNavHrefs(["savings"], locale).savings ?? "/demo"} />
            <MoneyShortcuts locale={locale} today={today} hrefs={{ savings: `${demoBase(locale)}/ahorros`, documents: `${demoBase(locale)}/justificantes`, taxes: `${demoBase(locale)}/impuestos` }} />
            <YearGlance locale={locale} year={2026} today={today} activity={activity} deadlines={upcomingDeadlines(today, demoModels(today))} />
            {reviewAskDue(demoSnapshot(locale).profile.onboardingCompletedAt, new Date(`${today}T12:00:00Z`)) ? <ReviewAsk locale={locale} /> : null}
          </>
        }
      />
    </>
  );
}

export function DemoDocuments({ locale, today }: Props) {
  const t = documentsText[locale];
  const d = demoText[locale];
  return (
    <section className="space-y-4">
      <div className="max-w-2xl md:hidden">
        <PhotoCapture locale={locale} today={today} demo />
      </div>
      <div className="max-w-2xl">
        {/* Ana attached her rent invoices; the software ones are still to find. */}
        <MissingInvoicesCard locale={locale} demo gmail={readMailConfig() ? { email: null } : null} missing={missingInvoices(business(demoMovements(today)).filter((row) => row.category === "telecom_software"))} />
      </div>
      <h2 className="text-xl font-semibold text-navy">{t.listTitle}</h2>
      <DocumentCards
        locale={locale}
        items={d.docs.rows.map((row) => ({
          id: row.file,
          fileName: row.file,
          mimeType: row.file.endsWith(".pdf") ? "application/pdf" : row.file.endsWith(".png") ? "image/png" : "image/jpeg",
          addedOn: row.added,
          attached: row.attached === "" ? null : row.attached,
        }))}
      />
    </section>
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
  const due = upcomingDeadlines(today, demoModels(today))[0] ?? null;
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

  // The answers carry the figures they quote and the screen they come from.
  const nav = shellText[locale].modules;
  const extras: Pick<ChatTurn, "figures" | "link">[] = [
    {
      figures: setAside
        ? [
            { label: "IVA", value: money(setAside.vatMinor), tone: "coral" },
            { label: "IRPF", value: money(setAside.incomeTaxMinor), tone: "brand" },
            { label: "Total", value: money(setAside.totalMinor), tone: "sage" },
          ]
        : undefined,
      link: { href: `${demoBase(locale)}/impuestos`, label: nav.taxes },
    },
    { link: { href: `${demoBase(locale)}/impuestos#detalle-303`, label: "Modelo 303" } },
    {
      figures: year
        ? [
            { label: activityText[locale].income, value: money(year.total.incomeMinor), tone: "sage" },
            { label: activityText[locale].expenses, value: money(year.total.expensesMinor), tone: "coral" },
            { label: activityText[locale].net, value: money(year.total.netMinor), tone: "brand" },
          ]
        : undefined,
      link: { href: `${demoBase(locale)}/actividad`, label: nav.activity },
    },
  ];
  return (
    <div className="space-y-6">
      <DemoChat turns={turns.map((turn, index) => ({ ...turn, ...extras[index] }))} locale={locale} />
      <p className="text-sm leading-6 text-muted">{t.answerNote}</p>
    </div>
  );
}

export function DemoSettings({ locale }: Props) {
  const d = demoText[locale];
  return (
    <div className="space-y-6">
      <ProfileCard snapshot={demoSnapshot(locale)} locale={locale} />
      <p className="flex items-center justify-between rounded-card border border-line bg-surface px-5 py-4 text-sm shadow-card">
        <span className="text-muted">{d.fields.plan}</span>
        <span className="rounded-pill bg-brand-soft px-3 py-1 font-semibold text-brand-action">{d.planValue}</span>
      </p>
      <GestorShareCard locale={locale} active={null} demo />
      <InstallApp locale={locale} />
    </div>
  );
}

/** The top of Ana's Taxes screen, alone: the home page shows it as a preview of the panel. */
export function DemoTaxesSummary({ locale, today }: Props) {
  const rows = business(demoMovements(today));
  const quarter = Number(today.slice(5, 7)) <= 3 ? 1 : Number(today.slice(5, 7)) <= 6 ? 2 : Number(today.slice(5, 7)) <= 9 ? 3 : 4;
  const period = isModelo303Quarter(quarter) ? modelo303Period(quarter) : null;
  const quarterRows = period ? rows.filter((row) => row.bookingDate >= period.from && row.bookingDate <= period.to) : [];
  const vat = isModelo303Quarter(quarter) ? estimateModelo303({ year: 2026, quarter, rows: quarterRows, earlierCreditsMinor: 0, calculatedOn: today }) : null;
  return (
    <TaxesOverview
      locale={locale}
      today={today}
      year={2026}
      quarter={quarter}
      dueOn={quarterDueOn(2026, quarter)}
      calendarHref={`${demoBase(locale)}/calendario`}
      m130={defaultModelo130(suggestModelo130(rows), quarter, today, demoTaxSituation.simplifiedModality)}
      m303={vat && vat.ok ? vat.estimate : null}
    />
  );
}

/** Ana's RETA bracket and scale, alone, for the home page. */
export function DemoRetaSummary({ locale, today }: Props) {
  const reta = retaFromMovements(suggestModelo130(business(demoMovements(today))), today);
  return <RetaOverview locale={locale} estimate={reta} scale={reta ? retaScale(reta.steps.totalRateHundredthsOfPercent) : []} />;
}

/** Ana's latest movements and invoices, for the home page. */
export function DemoMoneySummary({ locale, today }: Props) {
  const rows = demoQuarterRows(today)
    .slice()
    .sort((left, right) => (left.bookingDate === right.bookingDate ? 0 : left.bookingDate < right.bookingDate ? 1 : -1))
    .slice(0, 5);
  const invoices = demoInvoices(today);
  const totals = invoiceTotals(
    invoices.map((invoice) => ({ issueDate: invoice.issuedOn, payableMinor: invoice.totalMinor, paid: invoice.paidOn !== null, rectifying: false })),
    2026,
  );
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TransactionList
        locale={locale}
        items={rows.map((row, index) => ({
          id: `${row.bookingDate}-${index}`,
          bookingDate: row.bookingDate,
          description: row.description,
          category: row.category,
          activityScope: row.activityScope,
          vatTreatment: row.vatTreatment,
          withholdingPercent: row.withholdingPercent,
          amountMinor: row.amountMinor,
          currency: row.currency,
        }))}
      />
      <InvoiceTotalsCard totals={totals} locale={locale} />
    </div>
  );
}

/** Ana's year month by month, for the home page. */
export function DemoActivitySummary({ locale, today }: Props) {
  const year = summarizeYear(demoMovements(today), 2026)?.find((item) => item.currency === "EUR") ?? null;
  return year ? <ActivityYearView item={year} locale={locale} categories={transactionsText[locale].categories} /> : null;
}

/** Ana's retirement: the same planner as the app, on her year's figures. */
export function DemoRetirement({ locale, today }: Props) {
  const props = retirementProps(locale, suggestModelo130(business(demoMovements(today))), today);
  return (
    <div className="space-y-6">
      {props ? (
        <RetirementPlanner {...props} defaultAge={34} defaultYears={9} defaultCommunity="MD" />
      ) : (
        <p className="text-sm leading-6 text-muted">{retirementText[locale].noBrackets}</p>
      )}
      <PpesPlans locale={locale} />
      <RetirementNotes locale={locale} />
    </div>
  );
}

/** Ana's savings opportunities, read the same way as the app's loader. */
function demoOpportunities(locale: "es" | "en", today: string) {
  const rows = business(demoMovements(today));
  const suggestion = suggestModelo130(rows);
  const account = demoSnapshot(locale);
  const input = {
    today,
    suggestion,
    community: demoTaxSituation.community,
    simplifiedModality: demoTaxSituation.simplifiedModality,
    household: householdOfRecords(demoTaxSituation.taxpayer, demoTaxSituation.members, 2026),
    members: demoTaxSituation.members,
    taxpayerBirthYear: demoTaxSituation.taxpayer.birthYear,
    homeRentMinor: demoMovements(today)
      .filter((row) => row.activityScope === "personal" && row.category === "rent" && row.amountMinor < 0)
      .reduce((sum, row) => sum - row.amountMinor, 0),
    salaried: false,
    registrationStartDate: account.business.registrationStartDate,
    businessRows: rows,
  };
  const regional = regionalCreditsView(input);
  return { ...savingsWithRegionalList(savingsOpportunities(input), regional), regional, yearEnd: yearEndBase(input), hasActivity: Boolean(suggestion && suggestion.counts.used > 0) };
}

/** What the overview card needs of Ana's savings. */
function demoGlance(locale: UiLocale, today: string) {
  const { opportunities, regionalMinor } = demoOpportunities(locale, today);
  return { opportunities, regionalMinor };
}

/** Ana's possible savings: the same screen as the app, on her year's figures. */
export function DemoSavings({ locale, today }: Props) {
  const { opportunities, hasActivity, regional, yearEnd } = demoOpportunities(locale, today);
  const ids = productModules.map((item) => item.id);
  return <SavingsScreen locale={locale} opportunities={opportunities} hasActivity={hasActivity} hrefs={demoNavHrefs(ids, locale)} regional={regional} yearEnd={yearEnd ? { today, base: yearEnd } : null} />;
}

/** Ana's retirement planner, for the home page. */
export function DemoRetirementSummary({ locale, today }: Props) {
  const props = retirementProps(locale, suggestModelo130(business(demoMovements(today))), today);
  if (!props) {
    return <p className="text-sm leading-6 text-muted">{retirementText[locale].noBrackets}</p>;
  }
  return <RetirementPlanner {...props} defaultAge={34} defaultYears={9} defaultCommunity="MD" />;
}
