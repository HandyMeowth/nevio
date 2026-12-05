import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { ActivityYearView } from "@/features/activity/components/ActivityYearView";
import { activityYears, parseActivityYear, summarizeYear, type YearActivity } from "@/features/activity/monthly";
import { FinanceStoreError, readYearMovements } from "@/features/finance/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { todayIso } from "@/features/taxes/calendar";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { activityText } from "@/lib/i18n/activity";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

export const metadata: Metadata = {
  title: "Activity",
};

type ActivitySearchParams = Promise<{ year?: string | string[] }>;

export default function ActivityPage({ searchParams }: { searchParams: ActivitySearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ActivityContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ActivityContent({ searchParams }: { searchParams: ActivitySearchParams }) {
  const context = await requireSession("/activity");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="activity" pathname="/activity">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = activityText[language];
  const categories = transactionsText[language].categories;

  const params = await searchParams;
  const requested = Array.isArray(params.year) ? (params.year[0] ?? "") : (params.year ?? "");
  const currentYear = Number(todayIso(new Date(), snapshot.profile.timezone).slice(0, 4));
  const year = parseActivityYear(requested.trim(), currentYear);

  let activity: YearActivity[] | null = null;
  let failure: string | null = null;
  try {
    activity = summarizeYear(await readYearMovements(context.supabase, context.user.id, year), year);
    if (!activity) {
      failure = t.loadFailed;
    }
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    failure = translateMessage(error.message, language);
  }

  return (
    <AppShell current="activity" pathname="/activity" locale={snapshot.profile.preferredLanguage}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>

        <form method="get" action="/activity" className="flex flex-wrap items-end gap-3">
          <label className="block text-sm font-medium text-navy" htmlFor="year">
            {t.year}
            <Select id="year" name="year" defaultValue={String(year)} className="mt-2 w-32">
              {activityYears(currentYear).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </label>
          <Button type="submit">
            {t.show}
          </Button>
        </form>

        {failure ? (
          <p className="text-sm leading-6 text-danger" role="alert">
            {failure}
          </p>
        ) : null}

        {activity && activity.length === 0 ? (
          <Card className="space-y-4 p-5">
            <p className="text-sm leading-6 text-ink">{t.empty(year)}</p>
            <Link href="/transactions/import" className={buttonClassName("primary", "w-full sm:w-auto")}>
              {t.importCsv}
            </Link>
          </Card>
        ) : null}

        {(activity ?? []).map((item) => (
          <ActivityYearView key={item.currency} item={item} locale={language} categories={categories} />
        ))}
      </div>
    </AppShell>
  );
}
