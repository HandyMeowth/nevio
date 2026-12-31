import Link from "next/link";
import { BookOpen, Newspaper, PlayCircle } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import type { UiLocale } from "@/lib/i18n/locale";

const tab = "rounded-control px-2.5 py-2 sm:px-3 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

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
  current?: "demo" | "guias" | "novedades" | "newsletter";
  locale: UiLocale;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Wordmark />
      <nav aria-label="Marketing" className="flex flex-wrap items-center gap-1.5 text-sm font-semibold sm:gap-2">
        <LanguageSwitch locale={locale} />
        <Link
          href="/guias"
          aria-current={current === "guias" ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap ${tab}`}
        >
          <BookOpen aria-hidden="true" className="hidden h-4 w-4 text-brand-action sm:block" />
          {locale === "es" ? "Guías" : "Guides"}
        </Link>
        <Link
          href="/novedades"
          aria-current={current === "novedades" ? "page" : undefined}
          className={`hidden items-center gap-1.5 whitespace-nowrap sm:inline-flex ${tab}`}
        >
          <Newspaper aria-hidden="true" className="h-4 w-4 text-brand-action" />
          {locale === "es" ? "Novedades" : "News"}
        </Link>
        <Link
          href="/newsletter"
          aria-current={current === "newsletter" ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap ${tab}`}
        >
          Newsletters
        </Link>
        <Link
          href="/demo"
          aria-current={current === "demo" ? "page" : undefined}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-control bg-brand-action px-3 py-2 sm:px-4 text-white shadow-[0_6px_16px_rgba(106,63,242,0.30)] hover:bg-brand-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <PlayCircle aria-hidden="true" className="h-4 w-4" />
          {demo}
        </Link>
        <Link href="/sign-up" className={`hidden sm:inline-flex ${tab}`}>
          {createAccount}
        </Link>
        <Link href="/sign-in" className={`whitespace-nowrap border border-line bg-surface ${tab}`}>
          {signIn}
        </Link>
      </nav>
    </header>
  );
}
