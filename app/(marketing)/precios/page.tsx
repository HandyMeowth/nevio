import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LegalLinks } from "@/components/legal/LegalPage";
import { buttonClassName } from "@/components/ui/button";
import { monthlyPriceMinor, planCurrency, yearlyPriceMinor } from "@/features/billing/plan";
import { billingText } from "@/lib/i18n/billing";
import { formatMoney } from "@/lib/i18n/format";
import { requestLocale } from "@/lib/i18n/request";

const monthlyEs = formatMoney(monthlyPriceMinor, planCurrency, "es");
const yearlyEs = formatMoney(yearlyPriceMinor, planCurrency, "es");

export const metadata: Metadata = {
  title: "Precios",
  description: `El plan NEVIO: ${monthlyEs} al mes o ${yearlyEs} al año, precios sin IVA y sin permanencia.`,
  alternates: { canonical: "/precios" },
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  const t = billingText[locale].page;
  const monthly = formatMoney(monthlyPriceMinor, planCurrency, locale);
  const yearly = formatMoney(yearlyPriceMinor, planCurrency, locale);
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${t.title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header>
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-card border border-line bg-surface p-5 shadow-card">
            <h2 className="text-xl font-bold tracking-tight text-navy">{t.freeName}</h2>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy">{t.freePrice}</p>
            <p className="mt-3 text-sm leading-6 text-ink">{t.freeBody}</p>
          </article>
          <article className="rounded-card border border-line bg-surface p-5 shadow-card">
            <h2 className="text-xl font-bold tracking-tight text-navy">{t.paidName}</h2>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy">{monthly}</p>
            <p className="text-sm text-muted">{t.perMonth}</p>
            <p className="mt-3 text-xl font-bold text-navy">{yearly}</p>
            <p className="text-sm text-muted">{t.perYear}</p>
            <p className="mt-4 text-sm font-semibold text-ink">{t.noCommitment}</p>
            <p className="mt-1 text-sm text-muted">{t.beforeVat}</p>
            <p className="mt-3 text-sm leading-6 text-ink">{t.paidBody}</p>
          </article>
        </div>
        <Link href="/sign-up" className={buttonClassName("primary")}>
          {t.cta}
        </Link>
      </main>
      <footer lang={locale} className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {t.home}
        </Link>
        <LegalLinks locale={locale} />
      </footer>
    </div>
  );
}
