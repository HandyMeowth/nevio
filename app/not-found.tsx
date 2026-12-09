import Link from "next/link";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { buttonClassName } from "@/components/ui/button";
import { notFoundText } from "@/lib/i18n/not-found";
import { requestLocale } from "@/lib/i18n/request";

export default async function NotFound() {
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
