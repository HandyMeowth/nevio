import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import type { UiLocale } from "@/lib/i18n/locale";

const tab = "rounded-control px-3 py-2 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function MarketingHeader({
  createAccount = "Create account",
  signIn = "Sign in",
  demo = "Demo",
  current,
  locale,
}: {
  createAccount?: string;
  signIn?: string;
  demo?: string;
  current?: "demo";
  locale: UiLocale;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Wordmark />
      <nav aria-label="Marketing" className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <LanguageSwitch locale={locale} />
        <Link href="/demo" aria-current={current === "demo" ? "page" : undefined} className={`${tab} border border-brand/40 bg-white text-brand-action`}>
          {demo}
        </Link>
        <Link href="/sign-up" className={`hidden sm:inline-flex ${tab}`}>
          {createAccount}
        </Link>
        <Link
          href="/sign-in"
          className="whitespace-nowrap rounded-control bg-navy px-4 py-2 text-white hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {signIn}
        </Link>
      </nav>
    </header>
  );
}
