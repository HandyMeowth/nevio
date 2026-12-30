import Link from "next/link";
import { ReminderToggle } from "@/features/reminders/components/ReminderToggle";
import { readReminderChoice } from "@/features/reminders/services/store";
import { GestorCard } from "@/features/gestor/components/GestorCard";
import { RentaCard } from "@/features/taxes/components/RentaCard";
import { TaxesOverview } from "@/features/taxes/components/TaxesOverview";
import { HaciendaViewCard } from "@/features/taxes/components/HaciendaViewCard";
import { haciendaView } from "@/features/taxes/hacienda-view";
import { haciendaViewText } from "@/lib/i18n/hacienda-view";
import { checksText } from "@/lib/i18n/checks";
import { annualReturnRegistry, annualReturnSubject } from "@/features/taxes/rules/es/annual-return";
import { isIntraEuReverseCharge } from "@/features/invoices/eu";
import { FilingChoiceCard } from "@/features/taxes/components/FilingChoiceCard";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { defaultModelo130, quarterDueOn, quarterOf } from "@/features/taxes/overview";
import { modulesNoteOnTaxes, taxesScreen } from "@/features/taxes/regime-view";
import { taxOverviewText } from "@/lib/i18n/tax-overview";
import { AnnualReturnCard } from "@/features/taxes/components/AnnualReturnCard";
import { DeductionChecksCard } from "@/features/taxes/components/DeductionChecksCard";
import { deductionChecks, type DeductionChecks } from "@/features/taxes/deduction-checks";
import { readDeductibleExpenses } from "@/features/taxes/services/deduction-checks";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { BusinessTotalsCard } from "@/features/finance/components/BusinessTotalsCard";
import type { BusinessPeriodSummary } from "@/features/finance/business-totals";
import type { BusinessInvoiceSummary } from "@/features/finance/invoice-amounts";
import { parseAmount } from "@/features/finance/csv/amount";
import { FinanceStoreError, readBusinessInvoiceRows, readBusinessInvoiceSummary, readBusinessPeriodTotals } from "@/features/finance/services/store";
import { InvoiceStoreError, listInvoices, type InvoiceRecord } from "@/features/invoices/services/store";
import { issuedIncomeTotals, issuedVatLines } from "@/features/invoices/tax-rows";
import { Modelo303Card } from "@/features/taxes/components/Modelo303Card";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { minorToDecimal } from "@/features/finance/money";
import { estimateModelo303, isModelo303Quarter, modelo303Period, modelo303Quarters, type Modelo303Estimate } from "@/features/taxes/modelo303";
import { WithholdingsCard } from "@/features/taxes/components/WithholdingsCard";
import { quarterWithholdings, type QuarterWithholdings } from "@/features/taxes/withholdings";
import { withholdingsText } from "@/lib/i18n/withholdings";
import { Modelo349Card } from "@/features/taxes/components/Modelo349Card";
import { modelo349Summary } from "@/features/taxes/modelo349";
import { modelo349Text } from "@/lib/i18n/modelo349";
import { Modelo390Card } from "@/features/taxes/components/Modelo390Card";
import { LibrosRegistroCard, type LibrosSummary } from "@/features/taxes/components/LibrosRegistroCard";
import { issuedRows, receivedRows } from "@/features/taxes/aeat/libros-registro";
import { readBookExpenses } from "@/features/finance/services/supplier-details";
import { librosText } from "@/lib/i18n/libros";
import { annualVatSummary, yearOfModelo303 } from "@/features/taxes/modelo390";
import { modelo390Text } from "@/lib/i18n/modelo390";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { todayIso } from "@/features/taxes/calendar";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { ProfileStoreError } from "@/features/profile/services/store";
import { readAnnualEntries } from "@/features/profile/services/annual-entries-store";
import { emptyAnnualEntries, type AnnualEntries } from "@/features/profile/annual-entries";
import { readTaxSituation, type StoredTaxSituation } from "@/features/profile/services/tax-situation-store";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { onboardingText } from "@/lib/i18n/onboarding";
import { taxesText } from "@/lib/i18n/taxes";
import { AppLoading } from "@/components/layout/AppLoading";

export const metadata: Metadata = {
  title: "Taxes",
};

type TaxesSearchParams = Promise<{ vatQuarter?: string | string[]; vatCredits?: string | string[]; aeat?: string | string[]; aeat130?: string | string[]; libros?: string | string[] }>;

function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default function TaxesPage({ searchParams }: { searchParams: TaxesSearchParams }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <TaxesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TaxesContent({ searchParams }: { searchParams: TaxesSearchParams }) {
  const context = await requireSession("/taxes");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="taxes" pathname="/taxes">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = taxesText[language].page;
  const o = taxOverviewText[language];
  const banner = t.banner;

  if (snapshot.profile.taxJurisdiction !== "ES") {
    return (
      <AppShell current="taxes" pathname="/taxes" locale={snapshot.profile.preferredLanguage} banner={banner}>
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Modelo 130</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.notAvailable}</p>
        </header>
      </AppShell>
    );
  }

  let businessTotals: BusinessPeriodSummary | null = null;
  let invoiceSummary: BusinessInvoiceSummary | null = null;
  let suggestion: Modelo130Suggestion | null = null;
  // The invoices issued by the user. VAT falls due on the invoice date, so they are the source of
  // the VAT charged, and the movements that paid them are left out to avoid counting a quarter twice.
  let issuedInvoices: InvoiceRecord[] = [];
  try {
    issuedInvoices = await listInvoices(context.supabase, context.user.id);
  } catch (error) {
    if (!(error instanceof InvoiceStoreError)) {
      throw error;
    }
  }
  const paidInvoices = new Set(issuedInvoices.flatMap((invoice) => (invoice.transactionId ? [invoice.transactionId] : [])));
  const issuedForTax = issuedInvoices.map((invoice) => ({ issueDate: invoice.issueDate, withholdingMinor: invoice.withholdingMinor, lines: invoice.lines }));
  const annualPeriod = { from: "2026-01-01", to: "2026-12-31" };

  let businessTotalsMessage: string | null = null;
  try {
    const [totals, invoices] = await Promise.all([
      readBusinessPeriodTotals(context.supabase, context.user.id),
      readBusinessInvoiceSummary(context.supabase, context.user.id, {
        paid: paidInvoices,
        totals: issuedIncomeTotals(issuedForTax, annualPeriod),
      }),
    ]);
    businessTotals = totals;
    invoiceSummary = invoices.summary;
    suggestion = invoices.suggestion;
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    businessTotalsMessage = error.message;
  }

  let annualRows: Awaited<ReturnType<typeof readBusinessInvoiceRows>> = [];
  let annualSituation: StoredTaxSituation | null = null;
  let annualMessage: string | null = null;
  try {
    annualRows = await readBusinessInvoiceRows(context.supabase, context.user.id, annualPeriod, paidInvoices);
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    annualMessage = error.message;
  }
  let annualEntries: AnnualEntries = emptyAnnualEntries(2026);
  if (!annualMessage) {
    try {
      annualSituation = await readTaxSituation(context.supabase, context.user.id);
      annualEntries = await readAnnualEntries(context.supabase, context.user.id, 2026);
    } catch (error) {
      if (!(error instanceof ProfileStoreError)) {
        throw error;
      }
      annualMessage = error.message;
    }
  }

  // Modelo 303: a plain GET form. The estimate is calculated only when a quarter is asked for.
  const params = await searchParams;
  const quarterText = one(params.vatQuarter).trim();
  const creditsText = one(params.vatCredits).trim();
  const aeatParam = one(params.aeat);
  const aeat130Param = one(params.aeat130);
  const fileError130 = aeat130Param === "taxid" || aeat130Param === "name" || aeat130Param === "input" || aeat130Param === "read" || aeat130Param === "plan" ? aeat130Param : null;
  const fileError = aeatParam === "taxid" || aeatParam === "name" || aeatParam === "input" || aeatParam === "read" || aeatParam === "plan" ? aeatParam : null;
  let vatQuarter: number | null = null;
  let vatEstimate: Modelo303Estimate | null = null;
  let vatMessage: string | null = null;
  let vatChecks: DeductionChecks | null = null;
  // Receipts of the quarter that no issued invoice claims: they would be counted twice.
  let unlinkedReceipts = 0;
  const today = todayIso(new Date(), snapshot.profile.timezone);
  const currentQuarter = quarterOf(today);
  // With no quarter asked for, the current one is shown: the summary at the top needs it.
  {
    const quarter = quarterText === "" ? currentQuarter : /^[1-4]$/.test(quarterText) ? Number(quarterText) : 0;
    const credits = parseAmount(creditsText === "" ? "0" : creditsText);
    if (!isModelo303Quarter(quarter)) {
      vatMessage = "Choose a quarter of 2026.";
    } else if (!credits.ok || credits.minor < 0) {
      vatQuarter = quarter;
      vatMessage = "Enter the credits as zero or a positive amount, such as 0,00 or 150,00.";
    } else {
      vatQuarter = quarter;
      try {
        const rows = await readBusinessInvoiceRows(context.supabase, context.user.id, modelo303Period(quarter), paidInvoices);
        vatChecks = deductionChecks(await readDeductibleExpenses(context.supabase, context.user.id, modelo303Period(quarter)), modelo303Period(quarter).to);
        unlinkedReceipts = rows.filter((row) => row.category === "client_receipt" && row.amountMinor > 0).length;
        const result = estimateModelo303({
          year: 2026,
          quarter,
          rows,
          issued: issuedVatLines(issuedForTax, modelo303Period(quarter)),
          earlierCreditsMinor: credits.minor,
          calculatedOn: today,
        });
        if (result.ok) {
          vatEstimate = result.estimate;
        } else {
          vatMessage = result.message;
        }
      } catch (error) {
        if (!(error instanceof FinanceStoreError)) {
          throw error;
        }
        vatMessage = error.message;
      }
    }
  }

  // The four quarters for the annual summary, each with its own rows and invoices.
  let vatYear: (Modelo303Estimate | null)[] | null = null;
  let withholdings: QuarterWithholdings | null = null;
  const shownQuarter = (isModelo303Quarter(vatQuarter ?? currentQuarter) ? (vatQuarter ?? currentQuarter) : 4) as 1 | 2 | 3 | 4;
  try {
    const byQuarter = await Promise.all(
      modelo303Quarters.map((q) => readBusinessInvoiceRows(context.supabase, context.user.id, modelo303Period(q), paidInvoices)),
    );
    // These rows are already the quarter's: their own date is not needed to place them.
    withholdings = quarterWithholdings(
      byQuarter[shownQuarter - 1].map((row) => ({ ...row, bookingDate: modelo303Period(shownQuarter).from })),
      modelo303Period(shownQuarter),
    );
    vatYear = yearOfModelo303({
      calculatedOn: today,
      rowsOf: (q) => ({ rows: byQuarter[q - 1], issued: issuedVatLines(issuedForTax, modelo303Period(q)) }),
    });
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
  }

  // Record books: what the file would hold this year, and what is still missing.
  const librosParam = one(params.libros);
  const librosError = librosParam === "taxid" || librosParam === "name" || librosParam === "activity" || librosParam === "read" || librosParam === "plan" ? librosParam : null;
  let libros: LibrosSummary | null = null;
  // The year's business payments as the books read them: also the key I purchases of the 349.
  const bookExpenses = await readBookExpenses(context.supabase, context.user.id, annualPeriod).catch(() => null);
  try {
    const bookActivity = { type: "05" as const, iae: "" };
    if (!bookExpenses) {
      throw new FinanceStoreError("The payments could not be read.");
    }
    const received = receivedRows(bookExpenses, bookActivity, annualPeriod);
    libros = {
      invoiceLines: issuedRows(
        issuedInvoices.map((invoice) => ({
          series: invoice.series,
          number: invoice.number,
          issueDate: invoice.issueDate,
          rectifying: invoice.rectifiesInvoiceId !== null,
          client: { taxId: invoice.client.tax_id, legalName: invoice.client.legal_name, country: invoice.client.country },
          withholdingPercent: invoice.withholdingPercent,
          withholdingMinor: invoice.withholdingMinor,
          lines: invoice.lines,
        })),
        bookActivity,
        annualPeriod,
      ).length,
      payments: received.rows.length,
      missingSupplier: received.missingSupplier,
      missingVat: received.missingVat,
    };
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
  }

  const remindersOff = (await readReminderChoice(context.supabase, context.user.id).catch(() => "unknown")) === null;
  const rentaCard = (
    <RentaCard
      locale={language}
      rows={annualRows}
      issued={issuedIncomeTotals(issuedForTax, annualPeriod)}
      situation={annualSituation}
      entries={annualEntries}
      loadError={annualMessage}
    />
  );

  // An employee without an activity files only the Renta: the quarterly returns are not theirs.
  if (!snapshot.business) {
    return (
      <AppShell current="taxes" pathname="/taxes" locale={snapshot.profile.preferredLanguage} banner={banner}>
        <div className="min-w-0 space-y-8">
          <header className="max-w-2xl">
            <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{language === "es" ? "Tu Renta 2026" : "Your 2026 Renta"}</h1>
            <p className="mt-3 text-lg leading-8 text-muted">
              {language === "es"
                ? "Tu salario, tus retenciones y tus deducciones, para saber antes de la campaña si te devuelven o te toca pagar."
                : "Your salary, withholdings and credits, to know before the campaign whether you get money back or pay."}
            </p>
          </header>
          {rentaCard}
          {remindersOff ? <ReminderToggle locale={language} on={false} email={context.user.email} /> : null}
          <GestorCard locale={language} />
        </div>
    </AppShell>
  );
}

  const screen = taxesScreen(snapshot.business.taxRegime, snapshot.business.vatRegime);
  const businessCopy = onboardingText[language].business;
  const vatNote =
    snapshot.business.vatRegime === "recargo_equivalencia"
      ? businessCopy.vatRegimeRecargoNote
      : snapshot.business.vatRegime === "simplificado"
        ? businessCopy.vatRegimeSimplificadoNote
        : snapshot.business.vatRegime === "agricultura"
          ? businessCopy.vatRegimeAgriculturaNote
          : snapshot.business.vatRegime === "other"
            ? businessCopy.vatRegimeOtherNote
            : null;
  const askGestor = snapshot.business.taxRegime === "modules" || vatNote !== null;
  // What third parties report, next to the user's own figures. Folded when everything matches.
  const taxView = haciendaView({
    year: 2026,
    invoices: issuedInvoices.map((invoice) => ({
      client: invoice.client.legal_name,
      clientTaxId: invoice.client.tax_id,
      issueDate: invoice.issueDate,
      baseMinor: invoice.baseMinor,
      vatMinor: invoice.vatMinor,
      withholdingMinor: invoice.withholdingMinor,
      intraEu: isIntraEuReverseCharge(invoice.client.country, invoice.lines.map((line) => line.vatTreatment)),
    })),
    ownIncomeMinor: suggestion ? suggestion.incomeMinor : null,
    ownWithholdingsMinor: suggestion ? suggestion.withholdingsMinor : null,
    expensesWithoutDocument: vatChecks?.withoutDocument ?? 0,
  });

  return (
    <AppShell current="taxes" pathname="/taxes" locale={snapshot.profile.preferredLanguage} banner={banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">
            {screen.nothingQuarterly ? (language === "es" ? "Tus impuestos" : "Your taxes") : screen.modelo130 ? "Modelo 130" : "Modelo 303"}
          </h1>
          {screen.nothingQuarterly ? null : (
            <p className="mt-3 text-lg leading-8 text-muted">
              {screen.modelo130 ? t.intro : taxesText[language].m303.intro}
            </p>
          )}
        </header>
        {snapshot.business.taxRegime === "modules" ? (
          <p className="max-w-2xl text-sm leading-6 text-ink">{modulesNoteOnTaxes(businessCopy.taxRegimeModulesNote, screen.vatCaution)}</p>
        ) : null}
        {vatNote ? <p className="max-w-2xl text-sm leading-6 text-ink">{vatNote}</p> : null}
        {screen.vatCaution && snapshot.business.taxRegime !== "modules" ? (
          <p className="max-w-2xl text-sm leading-6 text-ink">{businessCopy.vatRegimeCaution}</p>
        ) : null}
        {askGestor ? <GestorCard locale={language} modules={snapshot.business.taxRegime === "modules"} /> : null}
        {screen.nothingQuarterly ? (
          <p>
            <Link href="/calendar" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
              {o.seeCalendar}
            </Link>
          </p>
        ) : (
          <TaxesOverview
            locale={language}
            today={today}
            year={2026}
            quarter={currentQuarter}
            dueOn={quarterDueOn(2026, currentQuarter)}
            calendarHref="/calendar"
            vatOnly={screen.vatOnly}
            incomeTaxOnly={screen.incomeTaxOnly}
            m130={screen.modelo130 ? defaultModelo130(suggestion, currentQuarter, today, annualSituation?.simplifiedModality ?? true) : null}
            m303={screen.modelo303 && vatQuarter === currentQuarter && creditsText === "" ? vatEstimate : null}
          />
        )}
        <FilingChoiceCard locale={language} settingsHref="/settings" />
        <DetailsSection
          id="hacienda" repeatsTitle
          title={haciendaViewText[language].title}
          hint={taxView.checks.length === 0 ? haciendaViewText[language].allGood : haciendaViewText[language].toCheck(taxView.checks.length)}
          defaultOpen={taxView.checks.length > 0}
        >
          <HaciendaViewCard locale={language} view={taxView} />
        </DetailsSection>
        {screen.vatChecks && vatChecks && vatChecks.expenses > 0 && vatQuarter !== null && isModelo303Quarter(vatQuarter) ? (
          <DetailsSection
            id="antes-de-deducir" repeatsTitle
            title={checksText[language].title(vatQuarter)}
            hint={vatChecks.withoutDocument > 0 ? checksText[language].invoiceTitle(vatChecks.withoutDocument) : o.detailsHint}
          >
            <DeductionChecksCard checks={vatChecks} period={modelo303Period(vatQuarter)} quarter={vatQuarter} locale={language} />
          </DetailsSection>
        ) : null}
        {screen.modelo130 ? (
        <DetailsSection id="detalle-130" title={o.details130} hint={o.detailsHint} defaultOpen={fileError130 !== null}>
          <Modelo130Form
            locale={language}
            fileError={fileError130}
            simplifiedModality={annualSituation?.simplifiedModality ?? true}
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
          />
        </DetailsSection>
        ) : null}
        {screen.modelo303 ? (
        <DetailsSection id="detalle-303" title={o.details303} hint={o.detailsHint} defaultOpen={quarterText !== "" || fileError !== null}>
          <Modelo303Card
            quarter={vatQuarter}
            credits={creditsText}
            estimate={vatEstimate}
            message={vatMessage ? translateMessage(vatMessage, language) : null}
            locale={language}
            checks={vatChecks}
            links={{ issuesInvoices: issuedInvoices.length > 0, unlinkedReceipts }}
            fileError={fileError}
          />
        </DetailsSection>
        ) : null}
        {withholdings ? (
          <DetailsSection id="detalle-retenciones" title={withholdingsText[language].section} hint={o.detailsHint}>
            <WithholdingsCard locale={language} quarter={shownQuarter} result={withholdings} />
          </DetailsSection>
        ) : null}
        <DetailsSection id="detalle-349" title={modelo349Text[language].section} hint={o.detailsHint}>
          <Modelo349Card
            locale={language}
            quarter={vatQuarter ?? currentQuarter}
            summary={modelo349Summary(
              issuedInvoices.map((invoice) => ({
                issueDate: invoice.issueDate,
                client: { legalName: invoice.client.legal_name, taxId: invoice.client.tax_id, country: invoice.client.country ?? "ES" },
                lines: invoice.lines,
              })),
              modelo303Period(isModelo303Quarter(vatQuarter ?? currentQuarter) ? ((vatQuarter ?? currentQuarter) as 1 | 2 | 3 | 4) : 4),
              bookExpenses ?? [],
            )}
          />
        </DetailsSection>
        {screen.modelo390 && vatYear ? (
          <DetailsSection id="detalle-390" title={modelo390Text[language].section} hint={o.detailsHint}>
            <Modelo390Card locale={language} summary={annualVatSummary(vatYear)} />
          </DetailsSection>
        ) : null}
        {libros ? (
          <DetailsSection id="detalle-libros" title={librosText[language].section} hint={o.detailsHint}>
            <LibrosRegistroCard locale={language} summary={libros} quarter={shownQuarter} error={librosError} />
          </DetailsSection>
        ) : null}
        <DetailsSection id="detalle-movimientos" title={o.detailsTotals} hint={o.detailsHint}>
          <BusinessTotalsCard summary={businessTotals} invoices={invoiceSummary} message={businessTotalsMessage ? translateMessage(businessTotalsMessage, language) : null} locale={language} />
        </DetailsSection>
        {screen.renta ? rentaCard : null}
        {/* With the reminders off, the Renta campaign would open unnoticed: offer them here. */}
        {remindersOff ? <ReminderToggle locale={language} on={false} email={context.user.email} /> : null}
        {screen.renta && annualReturnRegistry.applicable(annualReturnSubject, today) ? (
          <DetailsSection id="detalle-renta" repeatsTitle title={o.detailsAnnualReturn(2026)} hint={o.detailsAnnualReturnHint}>
            <AnnualReturnCard year={2026} onDate={today} suggestion={suggestion} locale={language} />
          </DetailsSection>
        ) : null}
        {/* The request form of "Three ways to file": its link (#gestor) opens this section. */}
        <DetailsSection id="pedir-gestor" repeatsTitle title={o.detailsGestor}>
          <GestorCard locale={language} modules={snapshot.business.taxRegime === "modules"} />
        </DetailsSection>
      </div>
    </AppShell>
  );
}
