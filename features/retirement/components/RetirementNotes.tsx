import Link from "next/link";
import { BookOpen } from "lucide-react";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { pensionPlanLimits2026 } from "@/features/taxes/rules/es/pension-plan-limits";
import { retirementPension2026 } from "@/features/taxes/rules/es/retirement-pension";
import type { UiLocale } from "@/lib/i18n/locale";
import { retirementText } from "@/lib/i18n/retirement";

/** The assumptions and the official sources behind the retirement screen, and the guide. */
export function RetirementNotes({ locale }: { locale: UiLocale }) {
  const t = retirementText[locale];
  const rules = [retirementPension2026, pensionPlanLimits2026];
  return (
    <div className="space-y-3">
      <Link href="/guias/retirement-for-autonomos-in-spain" className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 text-sm font-semibold text-brand-action shadow-card hover:bg-brand-soft/40">
        <BookOpen aria-hidden="true" className="h-5 w-5" />
        {t.guide}
      </Link>
      <DetailsSection id="antes-jubilacion" title={t.beforeTitle} hint={t.sources}>
        <div className="space-y-4 p-2 text-sm leading-6">
          <ul className="list-disc space-y-1.5 pl-5 text-ink">
            {t.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <ul className="space-y-1.5">
            {rules
              .flatMap((rule) => rule.sources)
              .map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline decoration-line underline-offset-4">
                    {source.title}
                  </a>
                  <span className="text-muted"> · {source.publisher}</span>
                </li>
              ))}
          </ul>
        </div>
      </DetailsSection>
    </div>
  );
}
