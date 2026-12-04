import Link from "next/link";
import type { ReactNode } from "react";
import { AppFrame } from "@/components/layout/AppFrame";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { buttonClassName } from "@/components/ui/button";
import { demoNavHrefs } from "@/features/demo/modules";
import { demoText } from "@/lib/i18n/demo";
import type { UiLocale } from "@/lib/i18n/locale";
import { productModules, type ProductModuleId } from "@/lib/modules";
import { shellText } from "@/lib/i18n/shell";

const hrefs = demoNavHrefs(productModules.map((module) => module.id));

/**
 * The demo shell: the same frame, rail and banner as the signed-in panel, with the rail
 * pointing at the demo pages. Every demo page goes through this, so the two cannot drift.
 */
export function DemoShell({
  current,
  locale,
  eyebrow,
  title,
  intro,
  banner,
  children,
}: {
  current: ProductModuleId;
  locale: UiLocale;
  /** Left out when the content renders its own header, as the signed-in overview does. */
  eyebrow?: string;
  title?: string;
  intro?: ReactNode;
  /** The module's own banner, as the signed-in page shows it. */
  banner?: string;
  children: ReactNode;
}) {
  const t = demoText[locale];
  const shell = shellText[locale];
  return (
    <>
      <DocumentLocale locale={locale} title={title ? `${title} · NEVIO` : `${t.ctaTitle} · NEVIO`} />
      <AppFrame
        current={current}
        lang={locale}
        labels={shell.modules}
        laterLabel={shell.later}
        banner={banner ?? shell.banner}
        hrefs={hrefs}
        topBanner={
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-navy px-5 py-3 text-sm text-white sm:px-8">
            <p>{t.notice}</p>
            <Link href="/" className="font-semibold text-white underline decoration-white/40 underline-offset-4">
              {t.back}
            </Link>
          </div>
        }
      >
        <div className="min-w-0 space-y-8">
          {title ? (
            <header className="max-w-2xl">
              {eyebrow && eyebrow !== title ? <p className="text-sm font-medium text-muted">{eyebrow}</p> : null}
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy sm:text-5xl">{title}</h1>
              {intro ? <p className="mt-3 text-lg leading-8 text-muted">{intro}</p> : null}
            </header>
          ) : null}
          {children}
          <section className="rounded-card border border-line bg-brand-soft/50 p-6">
            <h2 className="text-2xl font-semibold tracking-tight text-navy">{t.ctaTitle}</h2>
            <p className="mt-2 max-w-2xl text-base leading-7 text-ink">{t.ctaBody}</p>
            <Link href="/sign-up" className={buttonClassName("primary", "mt-4")}>
              {t.cta}
            </Link>
          </section>
        </div>
      </AppFrame>
    </>
  );
}
