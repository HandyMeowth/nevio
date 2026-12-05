import { ArrowDownRight, ArrowUpRight, Trophy } from "lucide-react";
import { Table, Td, Th } from "@/components/ui/table";
import type { YearActivity } from "@/features/activity/monthly";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { activityText } from "@/lib/i18n/activity";
import { activityViewText } from "@/lib/i18n/activity-view";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

function tone(minor: number): string {
  return minor < 0 ? "text-coral-ink" : minor > 0 ? "text-sage-ink" : "text-muted";
}

/**
 * One currency's year on the Activity page, the same in the app and the demo: the four totals,
 * a bar per month, where the money goes, and the full table folded underneath.
 */
export function ActivityYearView({ item, locale, categories }: { item: YearActivity; locale: UiLocale; categories: Record<string, string> }) {
  const t = activityText[locale];
  const v = activityViewText[locale];
  const money = (minor: number) => formatMoney(minor, item.currency, locale);
  const outOf = (month: { expensesMinor: number; taxSocialMinor: number }) => -(month.expensesMinor + month.taxSocialMinor);
  const highest = Math.max(1, ...item.months.flatMap((month) => [month.incomeMinor, outOf(month)]));
  const active = item.months.filter((month) => month.movements > 0);
  const best = active.reduce<(typeof item.months)[number] | null>((top, month) => (!top || month.netMinor > top.netMinor ? month : top), null);
  const average = active.length > 0 ? Math.round(item.total.netMinor / active.length) : 0;
  const positive = active.filter((month) => month.netMinor > 0).length;
  const totalOut = item.outflowsByCategory.reduce((sum, figure) => sum + Math.abs(figure.totalMinor), 0);
  const income = item.total.incomeMinor;

  const tiles = [
    { label: t.income, minor: item.total.incomeMinor, icon: <ArrowUpRight aria-hidden="true" className="h-4 w-4" />, chip: "bg-sage-soft text-sage-ink" },
    { label: t.expenses, minor: item.total.expensesMinor, icon: <ArrowDownRight aria-hidden="true" className="h-4 w-4" />, chip: "bg-coral-soft text-coral-ink" },
    { label: t.taxSocial, minor: item.total.taxSocialMinor, icon: <ArrowDownRight aria-hidden="true" className="h-4 w-4" />, chip: "bg-coral-soft text-coral-ink" },
  ];

  return (
    <div className="@container space-y-4">
      <div className="grid gap-3 @2xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-card bg-navy p-5 text-white shadow-card @2xl:col-span-1">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-action/50 blur-2xl" />
          <p className="relative text-sm text-white/70">{v.netYear}</p>
          <p className="relative mt-2 text-3xl font-semibold tracking-tight tabular-nums">{money(item.total.netMinor)}</p>
          <p className="relative mt-1 text-xs text-white/60">{v.positiveMonths(positive, active.length)}</p>
        </div>
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-card border border-line bg-surface p-5 shadow-card">
            <p className="flex items-center gap-2 text-sm text-muted">
              <span className={`grid h-6 w-6 place-items-center rounded-full ${tile.chip}`}>{tile.icon}</span>
              {tile.label}
            </p>
            <p className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${tone(tile.minor)}`}>{money(tile.minor)}</p>
          </div>
        ))}
      </div>

      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-navy">{v.chartTitle}</h2>
            <p className="mt-1 text-sm text-muted">{v.chartHint}</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-sage-ink/70" />
              {v.in}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-coral" />
              {v.out}
            </span>
          </div>
        </div>
        <div className="mt-6 flex h-52 items-end gap-1.5 sm:gap-3">
          {item.months.map((month) => {
            const isBest = best !== null && month.month === best.month;
            return (
              <div
                key={month.month}
                className={`group relative flex h-full flex-1 items-end justify-center gap-0.5 rounded-md px-0.5 sm:gap-1 ${isBest ? "bg-brand-soft/60" : ""}`}
                title={`${t.months[month.month - 1]} · ${t.net}: ${money(month.netMinor)}`}
              >
                <div className="w-full max-w-4 rounded-t-sm bg-sage-ink/70" style={{ height: `${(Math.max(0, month.incomeMinor) / highest) * 100}%` }} />
                <div className="w-full max-w-4 rounded-t-sm bg-coral" style={{ height: `${(Math.max(0, outOf(month)) / highest) * 100}%` }} />
                <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-pill bg-navy px-2 py-0.5 text-xs font-semibold text-white group-hover:block">
                  {money(month.netMinor)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex gap-1.5 text-[10px] text-muted sm:gap-3 sm:text-xs">
          {item.months.map((month) => (
            <span key={month.month} className="flex-1 text-center">
              {t.months[month.month - 1].slice(0, 3)}
            </span>
          ))}
        </div>
        <div className="mt-5 grid gap-3 border-t border-line pt-4 @xl:grid-cols-2">
          {best ? (
            <p className="flex items-center gap-3 text-sm">
              <span className="grid h-9 w-9 place-items-center rounded-control bg-brand-soft text-brand-action">
                <Trophy aria-hidden="true" className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-muted">{v.bestMonth}</span>
                <span className="font-semibold text-navy">
                  {t.months[best.month - 1]} · {money(best.netMinor)}
                </span>
              </span>
            </p>
          ) : null}
          <p className="text-sm">
            <span className="block text-muted">{v.average}</span>
            <span className={`text-lg font-semibold tabular-nums ${tone(average)}`}>{money(average)}</span>
          </p>
        </div>
      </section>

      <div className="grid gap-4 @3xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-lg font-semibold text-navy">{v.spendTitle}</h2>
          {item.outflowsByCategory.length === 0 ? (
            <p className="mt-3 text-sm leading-6 text-muted">{t.noOutflows}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {item.outflowsByCategory.map((figure) => {
                const part = totalOut > 0 ? Math.abs(figure.totalMinor) / totalOut : 0;
                return (
                  <li key={figure.category}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="text-ink">
                        {categories[figure.category] ?? figure.category} <span className="text-xs text-muted">· {figure.movements}</span>
                      </span>
                      <span className="font-semibold tabular-nums text-navy">{money(figure.totalMinor)}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-pill bg-paper">
                      <div className="h-2 rounded-pill bg-coral" style={{ width: `${Math.max(2, Math.round(part * 100))}%` }} />
                    </div>
                    {income > 0 ? <p className="mt-1 text-xs text-muted">{v.ofIncome(Math.round((Math.abs(figure.totalMinor) / income) * 100))}</p> : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <section className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-lg font-semibold text-navy">{t.businessTitle}</h2>
          <dl className="mt-4 space-y-3">
            <div className="rounded-control bg-sage-soft px-4 py-3">
              <dt className="text-xs font-medium text-sage-ink">{t.businessIn}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums text-navy">{money(item.total.businessInMinor)}</dd>
            </div>
            <div className="rounded-control bg-coral-soft px-4 py-3">
              <dt className="text-xs font-medium text-coral-ink">{t.businessOut}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums text-navy">{money(item.total.businessOutMinor)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted">{t.businessNote}</p>
        </section>
      </div>

      <DetailsSection id={`tabla-${item.currency}`} title={v.tableTitle} hint={v.tableHint}>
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
            {[...item.months.map((month) => ({ key: String(month.month), label: t.months[month.month - 1], figures: month, total: false })), { key: "total", label: t.total, figures: item.total, total: true }].map((row) => (
              <tr key={row.key} className={row.total ? "font-semibold text-navy" : undefined}>
                <Td>{row.label}</Td>
                <Td numeric>{money(row.figures.incomeMinor)}</Td>
                <Td numeric>{money(row.figures.expensesMinor)}</Td>
                <Td numeric>{money(row.figures.taxSocialMinor)}</Td>
                <Td numeric>{money(row.figures.otherMinor)}</Td>
                <Td numeric>
                  <span className={`font-semibold ${tone(row.figures.netMinor)}`}>{money(row.figures.netMinor)}</span>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
        <p className="mt-3 px-1 text-sm leading-6 text-muted">{t.note}</p>
      </DetailsSection>
    </div>
  );
}
