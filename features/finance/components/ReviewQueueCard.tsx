import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { ReviewQueue } from "@/features/finance/review-queue";
import { reviewQueueTotal } from "@/features/finance/review-queue";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";

/**
 * What still keeps a movement out of the estimates, as three counts.
 * Each one links to the movements it counts, so the screen is a queue of work rather than a list.
 */
export function ReviewQueueCard({ queue, locale, interactive = true }: { queue: ReviewQueue; locale: UiLocale; interactive?: boolean }) {
  const t = transactionsText[locale].review;
  if (reviewQueueTotal(queue) === 0) {
    return (
      <Card className="p-5">
        <p className="text-sm leading-6 text-sage-ink">{t.allDone}</p>
      </Card>
    );
  }
  const items = [
    { id: "uncategorized", count: queue.uncategorized, label: t.uncategorized, note: t.uncategorizedNote, href: "/transactions?uncategorized=1" },
    { id: "unreviewed", count: queue.unreviewed, label: t.unreviewed, note: t.unreviewedNote, href: "/transactions?scope=unreviewed" },
    { id: "missingVat", count: queue.missingVat, label: t.missingVat, note: t.missingVatNote, href: "/transactions?scope=business&vat=missing" },
  ].filter((item) => item.count > 0);
  return (
    <section aria-labelledby="review-queue-heading" className="space-y-4">
      <div className="max-w-2xl">
        <h2 id="review-queue-heading" className="text-2xl font-bold tracking-tight text-navy">
          {t.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.intro}</p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id} className="flex flex-col p-5">
            <dt className="text-sm font-semibold text-muted">{item.label}</dt>
            <dd className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-coral-ink">{item.count}</dd>
            <p className="mt-2 flex-1 text-sm leading-6 text-ink">{item.note}</p>
            {interactive ? (
              <Link href={item.href} className="mt-3 inline-flex text-sm font-semibold text-navy underline decoration-line underline-offset-4">
                {t.open}
              </Link>
            ) : null}
          </Card>
        ))}
      </dl>
    </section>
  );
}
