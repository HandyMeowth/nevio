import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { InstallApp } from "@/features/mobile/components/InstallApp";
import { PhotoCapture } from "@/features/mobile/components/PhotoCapture";
import { daysUntil, type FilingDeadline } from "@/features/taxes/calendar";
import { mobileText } from "@/lib/i18n/mobile";
import type { UiLocale } from "@/lib/i18n/locale";

/**
 * The phone's first screen: a receipt photo, the movements left to sort and the next deadline.
 * Hidden from a wide screen, where the full overview already shows all of it.
 */
export function QuickActions({
  locale,
  today,
  deadline,
  pending,
  sortHref,
  demo = false,
  always = false,
}: {
  locale: UiLocale;
  today: string;
  deadline: FilingDeadline | null;
  pending: number | null;
  sortHref: string;
  demo?: boolean;
  /** Shown on every screen, as in the phone of the home page. */
  always?: boolean;
}) {
  const t = mobileText[locale];
  return (
    <Card className={`space-y-4 p-5 ${always ? "" : "md:hidden"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-action">{t.eyebrow}</p>
      <PhotoCapture locale={locale} today={today} demo={demo} />
      {pending !== null ? (
        pending > 0 ? (
          <Link href={sortHref} className="flex min-h-12 items-center justify-between rounded-card border border-line bg-surface px-4 text-base font-semibold text-navy">
            {t.sort(pending)}
            <ArrowRight aria-hidden="true" className="h-4 w-4 text-muted" />
          </Link>
        ) : (
          <p className="text-sm text-sage-ink">{t.nothingToSort}</p>
        )
      ) : null}
      {deadline ? (
        <p className="flex items-center gap-2 text-sm text-ink">
          <CalendarClock aria-hidden="true" className="h-4 w-4 text-brand-action" />
          {t.nextDeadline(`Modelo ${deadline.model}`, Math.max(0, daysUntil(today, deadline.dueOn)))}
        </p>
      ) : null}
      {always ? null : <InstallApp locale={locale} compact />}
    </Card>
  );
}
