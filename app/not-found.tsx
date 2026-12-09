import Link from "next/link";
import { Suspense } from "react";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { buttonClassName } from "@/components/ui/button";
import { notFoundText } from "@/lib/i18n/not-found";
import { requestLocale } from "@/lib/i18n/request";

/**
 * Reading the visitor's language needs the request headers, which Next cannot prerender.
 * The Suspense boundary keeps that read out of the prerendered shell, the same way the legal
 * and the guide pages do it. Without it the build fails on /_not-found.
 */
export default function NotFound() {
  return (
    <Suspense fallback={null}>
      <NotFoundContent />
    </Suspense>
  );
}

async function NotFoundContent() {
  const locale = await requestLocale();
  const t = notFoundText[locale];
  const links = [
    { href: "/calculadoras", label: t.calculators },
    { href: "/guias", label: t.guides },
    { href: "/ayuda", label: t.help },
  ];

  return (
    <main id="main" lang={locale} className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-5 py-16">
      <DocumentLocale locale={locale} title={`${t.title} · NEVIO`} />
      <p className="text-sm font-medium text-muted">{t.code}</p>
      <h1 className="mt-3 text-4xl font-semibold text-navy">{t.title}</h1>
      <p className="mt-4 text-muted">{t.body}</p>
      <Link href="/" className={buttonClassName("primary", "mt-8 w-fit")}>
        {t.home}
      </Link>
      <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="text-navy underline decoration-line underline-offset-4">
            {link.label}
          </Link>
        ))}
      </p>
    </main>
  );
}
