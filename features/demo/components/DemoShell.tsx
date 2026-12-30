import Link from "next/link";
import type { ReactNode } from "react";
import { AppFrame } from "@/components/layout/AppFrame";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { demoNavHrefs } from "@/features/demo/modules";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { demoText } from "@/lib/i18n/demo";
import type { UiLocale } from "@/lib/i18n/locale";
import { productModules, type ProductModuleId } from "@/lib/modules";
import { shellText } from "@/lib/i18n/shell";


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
        hrefs={demoNavHrefs(productModules.map((module) => module.id), locale)}
        prefetchFull
        topBanner={
          // One bar in the demo: whose data this is, and the module's own caveat in smaller type.
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-navy px-5 py-2.5 text-sm text-white print:hidden sm:px-8">
            <p className="min-w-0">
              <span className="mr-2 rounded-pill bg-brand-action px-2 py-0.5 text-xs font-semibold">{t.demoTag}</span>
              {t.notice} {banner ? <span className="text-white/65">{banner}</span> : null}
            </p>
            <Link href="/" className="shrink-0 text-xs font-semibold text-white underline decoration-white/40 underline-offset-4">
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
          <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-action to-[#4b2bb8] p-6 text-white shadow-[0_18px_40px_rgba(106,63,242,0.25)] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative">
              <h2 className="text-2xl font-semibold tracking-tight">{t.ctaTitle}</h2>
              <p className="mt-2 max-w-xl text-base leading-7 text-white/85">{t.ctaBody}</p>
            </div>
            <Link
              href="/sign-up"
              className="relative mt-4 inline-flex shrink-0 items-center justify-center rounded-control bg-white px-5 py-3 text-sm font-semibold text-brand-action shadow-card hover:bg-brand-soft sm:mt-0"
            >
              {t.cta}
            </Link>
          </section>
          {/* The home screen already has the form, inside its news block: not twice in a row. */}
          {current === "overview" ? null : <NewsletterForm locale={locale} />}
        </div>
      </AppFrame>
    </>
  );
}
