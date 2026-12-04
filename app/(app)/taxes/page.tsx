import { AnnualReturnCard } from "@/features/taxes/components/AnnualReturnCard";
import { DeductionChecksCard } from "@/features/taxes/components/DeductionChecksCard";
import { deductionChecks, type DeductionChecks } from "@/features/taxes/deduction-checks";
import { readDeductibleExpenses } from "@/features/taxes/services/deduction-checks";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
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
import { estimateModelo303, isModelo303Quarter, modelo303Period, type Modelo303Estimate } from "@/features/taxes/modelo303";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { deadlinesForYear, todayIso } from "@/features/taxes/calendar";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { formatDate } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { taxesText } from "@/lib/i18n/taxes";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Taxes",
};

type TaxesSearchParams = Promise<{ vatQuarter?: string | string[]; vatCredits?: string | string[]; aeat?: string | string[]; aeat130?: string | string[] }>;

function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default function TaxesPage({ searchParams }: { searchParams: TaxesSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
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

  const deadline = deadlinesForYear(2026).find((item) => item.model === "130" && item.period.quarter === 4);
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

  let businessTotalsMessage: string | null = null;
  try {
    const [totals, invoices] = await Promise.all([
      readBusinessPeriodTotals(context.supabase, context.user.id),
      readBusinessInvoiceSummary(context.supabase, context.user.id, {
        paid: paidInvoices,
        totals: issuedIncomeTotals(issuedForTax, { from: "2026-01-01", to: "2026-12-31" }),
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
  if (quarterText !== "") {
    const quarter = /^[1-4]$/.test(quarterText) ? Number(quarterText) : 0;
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
          calculatedOn: todayIso(new Date(), snapshot.profile.timezone),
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

  return (
    <AppShell current="taxes" pathname="/taxes" locale={snapshot.profile.preferredLanguage} banner={banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Modelo 130</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            {t.intro}
          </p>
        </header>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">{t.beforeTitle}</h2>
          <p className="mt-3 text-sm leading-6 text-ink">
            {t.beforeBody}
          </p>
          <p className="mt-3 text-sm leading-6 text-ink">
            <Link href="/calendar" className="font-semibold text-navy underline decoration-line underline-offset-4">
              {t.seeDeadline}
            </Link>
            {deadline ? t.dueOn(formatDate(deadline.dueOn, language)) : null}
          </p>
        </Card>
        <BusinessTotalsCard summary={businessTotals} invoices={invoiceSummary} message={businessTotalsMessage ? translateMessage(businessTotalsMessage, language) : null} locale={language} />
        <Modelo130Form
          locale={language}
          fileError={fileError130}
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
        {vatChecks && vatChecks.expenses > 0 && vatQuarter !== null && isModelo303Quarter(vatQuarter) ? (
          <DeductionChecksCard checks={vatChecks} period={modelo303Period(vatQuarter)} quarter={vatQuarter} locale={language} />
        ) : null}
        <AnnualReturnCard year={2026} onDate={todayIso(new Date(), snapshot.profile.timezone)} suggestion={suggestion} locale={language} />
      </div>
    </AppShell>
  );
}
