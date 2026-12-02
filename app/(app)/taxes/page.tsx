import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { BusinessTotalsCard } from "@/features/finance/components/BusinessTotalsCard";
import type { BusinessPeriodSummary } from "@/features/finance/business-totals";
import type { BusinessInvoiceSummary } from "@/features/finance/invoice-amounts";
import { FinanceStoreError, readBusinessInvoiceSummary, readBusinessPeriodTotals } from "@/features/finance/services/store";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { deadlinesForYear, formatCalendarDate } from "@/features/taxes/calendar";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Taxes",
};

export default function TaxesPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading taxes…</p>}>
      <TaxesContent />
    </Suspense>
  );
}

async function TaxesContent() {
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

  const banner = "This Modelo 130 figure is an estimate and is not saved. Documents and open banking are not live.";

  if (snapshot.profile.taxJurisdiction !== "ES") {
    return (
      <AppShell current="taxes" pathname="/taxes" locale={snapshot.profile.preferredLanguage} banner={banner}>
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">Taxes</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Modelo 130</h1>
          <p className="mt-3 text-lg leading-8 text-muted">This estimate is not available for your jurisdiction.</p>
        </header>
      </AppShell>
    );
  }

  const deadline = deadlinesForYear(2026).find((item) => item.model === "130" && item.period.quarter === 4);
  let businessTotals: BusinessPeriodSummary | null = null;
  let invoiceSummary: BusinessInvoiceSummary | null = null;
  let businessTotalsMessage: string | null = null;
  try {
    [businessTotals, invoiceSummary] = await Promise.all([
      readBusinessPeriodTotals(context.supabase, context.user.id),
      readBusinessInvoiceSummary(context.supabase, context.user.id),
    ]);
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    businessTotalsMessage = error.message;
  }

  return (
    <AppShell current="taxes" pathname="/taxes" locale={snapshot.profile.preferredLanguage} banner={banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">Taxes</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Modelo 130</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            An estimate for the fourth quarter of 2026. Enter cumulative figures from 1 January to 31 December 2026. Nothing is saved.
          </p>
        </header>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">Before you rely on this estimate</h2>
          <p className="mt-3 text-sm leading-6 text-ink">
            This is an estimate from your own figures. NEVIO does not know which expenses are deductible. This is not tax advice. NEVIO files nothing. Check the result with your asesor.
          </p>
          <p className="mt-3 text-sm leading-6 text-ink">
            <Link href="/calendar" className="font-semibold text-navy underline decoration-line underline-offset-4">
              See the filing deadline
            </Link>
            {deadline ? ` The fourth quarter of 2026 is due on ${formatCalendarDate(deadline.dueOn)}.` : null}
          </p>
        </Card>
        <BusinessTotalsCard summary={businessTotals} invoices={invoiceSummary} message={businessTotalsMessage} />
        <Modelo130Form />
      </div>
    </AppShell>
  );
}
