import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { activityYears, parseActivityYear, summarizeYear, type YearActivity } from "@/features/activity/monthly";
import { FinanceStoreError, readYearMovements } from "@/features/finance/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { todayIso } from "@/features/taxes/calendar";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { activityText } from "@/lib/i18n/activity";
import { formatMoney } from "@/lib/i18n/format";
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

function amountClass(minor: number): string {
  return minor < 0 ? "text-coral-ink" : minor > 0 ? "text-sage-ink" : "text-muted";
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
  const money = (minor: number, currency: string) => formatMoney(minor, currency, language);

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
          <Button type="submit" className="bg-sage text-white hover:bg-sage-ink">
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

        {activity && activity.length > 0 ? <p className="max-w-2xl text-sm leading-6 text-muted">{t.note}</p> : null}

        {(activity ?? []).map((item) => (
          <div key={item.currency} className="space-y-8">
            <section aria-labelledby={`months-${item.currency}`}>
              <h2 id={`months-${item.currency}`} className="text-2xl font-semibold text-navy">
                {t.monthsTitle(item.currency)}
              </h2>
              <div className="mt-4">
                <Table>
                  <thead>
                    <tr>
                      <Th>{t.month}</Th>
                      <Th numeric>{t.income}</Th>
                      <Th numeric>{t.expenses}</Th>
                      <Th numeric>{t.taxSocial}</Th>
                      <Th numeric>{t.other}</Th>
                      <Th numeric>{t.net}</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.months.map((month) => (
                      <tr key={month.month}>
                        <Td>{t.months[month.month - 1]}</Td>
                        <Td numeric>{money(month.incomeMinor, item.currency)}</Td>
                        <Td numeric>{money(month.expensesMinor, item.currency)}</Td>
                        <Td numeric>{money(month.taxSocialMinor, item.currency)}</Td>
                        <Td numeric>{money(month.otherMinor, item.currency)}</Td>
                        <Td numeric>
                          <span className={`font-semibold ${amountClass(month.netMinor)}`}>{money(month.netMinor, item.currency)}</span>
                        </Td>
                      </tr>
                    ))}
                    <tr>
                      <Td>
                        <span className="font-semibold text-navy">{t.total}</span>
                      </Td>
                      <Td numeric>
                        <span className="font-semibold text-navy">{money(item.total.incomeMinor, item.currency)}</span>
                      </Td>
                      <Td numeric>
                        <span className="font-semibold text-navy">{money(item.total.expensesMinor, item.currency)}</span>
                      </Td>
                      <Td numeric>
                        <span className="font-semibold text-navy">{money(item.total.taxSocialMinor, item.currency)}</span>
                      </Td>
                      <Td numeric>
                        <span className="font-semibold text-navy">{money(item.total.otherMinor, item.currency)}</span>
                      </Td>
                      <Td numeric>
                        <span className={`font-semibold ${amountClass(item.total.netMinor)}`}>{money(item.total.netMinor, item.currency)}</span>
                      </Td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </section>

            <Card className="p-5">
              <h2 className="text-2xl font-semibold text-navy">{t.businessTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{t.businessNote}</p>
              <dl className="mt-4 max-w-md space-y-2 text-sm text-ink">
                <div className="flex items-baseline justify-between gap-4">
                  <dt>{t.businessIn}</dt>
                  <dd className="font-semibold text-navy tabular-nums">{money(item.total.businessInMinor, item.currency)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt>{t.businessOut}</dt>
                  <dd className="font-semibold text-navy tabular-nums">{money(item.total.businessOutMinor, item.currency)}</dd>
                </div>
              </dl>
            </Card>

            <section aria-labelledby={`categories-${item.currency}`}>
              <h2 id={`categories-${item.currency}`} className="text-2xl font-semibold text-navy">
                {t.categoriesTitle}
              </h2>
              {item.outflowsByCategory.length === 0 ? (
                <p className="mt-3 text-sm leading-6 text-muted">{t.noOutflows}</p>
              ) : (
                <div className="mt-4">
                  <Table>
                    <thead>
                      <tr>
                        <Th>{t.category}</Th>
                        <Th numeric>{t.movements}</Th>
                        <Th numeric>{t.amount}</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.outflowsByCategory.map((figure) => (
                        <tr key={figure.category}>
                          <Td>{categories[figure.category] ?? figure.category}</Td>
                          <Td numeric>{figure.movements}</Td>
                          <Td numeric>{money(figure.totalMinor, item.currency)}</Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </section>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
