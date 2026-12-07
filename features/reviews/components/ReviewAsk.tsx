import { Star } from "lucide-react";
import { reviewUrls } from "@/features/reviews/review-link";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: { title: "¿Te está ayudando NEVIO?", body: "Una opinión sincera en Trustpilot ayuda a otros autónomos a encontrarnos. Buena o mala, la leemos.", action: "Dejar mi opinión" },
  en: { title: "Is NEVIO helping you?", body: "An honest review on Trustpilot helps other autónomos find us. Good or bad, we read it.", action: "Leave a review" },
} as const;

/** One quiet ask for a review, the same in the app and the demo. Hidden while no review page is set. */
export function ReviewAsk({ locale }: { locale: UiLocale }) {
  const reviewUrl = reviewUrls[locale];
  if (!reviewUrl) return null;
  const t = text[locale];
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start gap-3">
        <Star aria-hidden="true" className="mt-0.5 h-5 w-5 text-brand-action" />
        <div>
          <h2 className="font-semibold text-navy">{t.title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{t.body}</p>
        </div>
      </div>
      <a href={reviewUrl} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d]">
        {t.action}
      </a>
    </section>
  );
}
