import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { ArrowRight, CalendarClock, Download, Landmark, Receipt } from "lucide-react";
import type { Modelo130Estimate } from "@/features/taxes/modelo130";
import type { Modelo303Estimate } from "@/features/taxes/modelo303";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { taxOverviewText } from "@/lib/i18n/tax-overview";

type Props = {
  locale: UiLocale;
  today: string;
  year: number;
  quarter: number;
  /** The quarter's last filing day for both returns, or null when it is not known. */
  dueOn: string | null;
  calendarHref: string;
  m130: Modelo130Estimate | null;
  m303: Modelo303Estimate | null;
  /** Income tax under módulos is not this estimate. The header and the cards then show the Modelo 303 alone. */
  vatOnly?: boolean;
  /** Outside the general VAT regime the Modelo 303 is not this estimate. The header then shows the Modelo 130 alone. */
  incomeTaxOnly?: boolean;
};

function daysBetween(from: string, to: string): number {
  const day = (value: string) => Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
  return Math.round((day(to) - day(from)) / 86_400_000);
}

function share(part: number, whole: number): string {
  return `${whole > 0 ? Math.max(2, Math.min(100, Math.round((Math.max(0, part) / whole) * 100))) : 0}%`;
}

function Bar({ label, amount, width, tone }: { label: string; amount: string; width: string; tone: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums text-navy">{amount}</span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-pill bg-paper">
        <div className={`h-2.5 rounded-pill ${tone}`} style={{ width }} />
      </div>
    </div>
  );
}

/**
 * The top of the taxes page, the same in the app and the demo: what the quarter will cost, by when,
 * and where each amount comes from. The forms and every box stay below, folded.
 */
export function TaxesOverview({ locale, today, year, quarter, dueOn, calendarHref, m130, m303, vatOnly = false, incomeTaxOnly = false }: Props) {
  const t = taxOverviewText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const pay130 = !vatOnly && m130 && m130.box19Meaning === "to-pay" ? m130.amountMinor : 0;
  const pay303 = !incomeTaxOnly && m303 && m303.boxes["71"] > 0 ? m303.boxes["71"] : 0;
  const days = dueOn ? daysBetween(today, dueOn) : null;
  const countdown = days === null ? null : days > 0 ? t.inDays(days) : days === 0 ? t.dueToday : t.overdue;

  const income = m130?.inputs.incomeMinor ?? 0;
  const expenses = m130?.inputs.deductibleExpensesMinor ?? 0;
  const charged = m303?.boxes["27"] ?? 0;
  const paid = m303?.boxes["45"] ?? 0;

  const label303 = !m303 ? null : m303.boxes["71"] > 0 ? t.toPay : m303.boxes["71"] < 0 ? t.carryForward : t.nothing;
  const label130 = !m130 ? null : m130.box19Meaning === "to-pay" && m130.amountMinor > 0 ? t.toPay : m130.box19Meaning === "negative-return" ? t.toReturn : t.nothing;

  return (
    <section className="@container space-y-4">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white shadow-card sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-action/40 blur-3xl" />
        <div className="relative flex flex-col gap-6 @2xl:flex-row @2xl:items-end @2xl:justify-between">
          <div>
            <p className="text-sm font-medium text-white/70">{t.title(quarter, year)}</p>
            <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-white/60">{t.totalLabel}</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">{money(pay130 + pay303)}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/75">{incomeTaxOnly ? t.incomeTaxOnly : vatOnly ? t.vatOnly : t.both}</p>
          </div>
          {dueOn ? (
            <div className="rounded-card bg-white/10 p-4 ring-1 ring-white/15 @2xl:min-w-60">
              <p className="flex items-center gap-2 text-sm text-white/80">
                <CalendarClock aria-hidden="true" className="h-4 w-4" />
                {t.dueOn(formatDate(dueOn, locale))}
              </p>
              {countdown ? <p className="mt-1 text-2xl font-semibold">{countdown}</p> : null}
              <Link href={calendarHref} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4">
                {t.seeCalendar}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 @3xl:grid-cols-2">
        {vatOnly ? null : (
        <article className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-control bg-brand-soft text-brand-action">
                <Landmark aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-navy">{t.m130Name}</h2>
                <p className="text-sm text-muted">{t.m130Sub}</p>
              </div>
            </div>
            {label130 ? <span className="rounded-pill bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-action">{label130}</span> : null}
          </div>
          {m130 ? (
            <>
              <p className="mt-4 text-4xl font-semibold tracking-tight tabular-nums text-navy">{money(m130.boxes["19"])}</p>
              <div className="mt-5 space-y-3">
                <Bar label={t.income} amount={money(income)} width={share(income, income)} tone="bg-sage-ink/70" />
                <Bar label={t.expenses} amount={money(-expenses)} width={share(expenses, income)} tone="bg-coral" />
                <Bar label={t.net} amount={money(m130.boxes["03"])} width={share(m130.boxes["03"], income)} tone="bg-brand-action" />
              </div>
              <dl className="mt-4 space-y-1 rounded-control bg-paper px-3 py-2 text-sm leading-6">
                {[
                  { label: t.rate, minor: m130.boxes["04"] },
                  { label: t.earlier, minor: -m130.boxes["05"] },
                  { label: t.withheld, minor: -m130.boxes["06"] },
                  // The payment never goes below zero before the reduction: the form keeps box 12 at 0 or more.
                  { label: t.floor, minor: m130.boxes["12"] - (m130.boxes["04"] - m130.boxes["05"] - m130.boxes["06"]) },
                  { label: t.reduction, minor: -m130.boxes["13"] },
                  { label: t.negatives, minor: -m130.boxes["15"] },
                ]
                  .filter((line) => line.minor !== 0)
                  .map((line) => (
                    <div key={line.label} className="flex justify-between gap-3">
                      <dt className="text-muted">{line.label}</dt>
                      <dd className="tabular-nums text-ink">{money(line.minor)}</dd>
                    </div>
                  ))}
                <div className="flex justify-between gap-3 border-t border-line pt-1 font-semibold text-navy">
                  <dt>{t.result}</dt>
                  <dd className="tabular-nums">{money(m130.boxes["19"])}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-5 text-muted">{t.m130Assumption}</p>
            </>
          ) : (
            <p className="mt-4 text-sm leading-6 text-muted">{t.m130Missing}</p>
          )}
          <a href="#detalle-130" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-action">
            {t.change130}
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </article>
        )}

        {incomeTaxOnly ? null : (
        <article className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-control bg-coral-soft text-coral-ink">
                <Receipt aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-navy">{t.m303Name}</h2>
                <p className="text-sm text-muted">{t.m303Sub}</p>
              </div>
            </div>
            {label303 ? <span className="rounded-pill bg-coral-soft px-2.5 py-1 text-xs font-semibold text-coral-ink">{label303}</span> : null}
          </div>
          {m303 ? (
            <>
              <p className="mt-4 text-4xl font-semibold tracking-tight tabular-nums text-navy">{money(m303.boxes["71"])}</p>
              <div className="mt-5 space-y-3">
                <Bar label={t.vatCharged} amount={money(charged)} width={share(charged, Math.max(charged, paid))} tone="bg-coral" />
                <Bar label={t.vatPaid} amount={money(-paid)} width={share(paid, Math.max(charged, paid))} tone="bg-sage-ink/70" />
              </div>
              <p className="mt-4 rounded-control bg-paper px-3 py-2 text-sm leading-6 text-ink">
                {money(charged)} − {money(paid)} = <span className="font-semibold text-navy">{money(m303.boxes["46"])}</span>
              </p>
              <a href="#aeat-file" className={buttonClassName("primary", "mt-4 self-start bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
                <Download aria-hidden="true" className="h-4 w-4" />
                {t.file303}
              </a>
            </>
          ) : (
            <p className="mt-4 text-sm leading-6 text-muted">{t.m303Missing}</p>
          )}
          <a href="#detalle-303" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-action">
            {t.boxes303}
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </article>
        )}
      </div>
      <p className="text-xs leading-5 text-muted">{t.estimateNote}</p>
    </section>
  );
}
