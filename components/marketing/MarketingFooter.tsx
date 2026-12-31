import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { footerText } from "@/lib/i18n/footer";
import { legalText } from "@/lib/i18n/legal";
import type { UiLocale } from "@/lib/i18n/locale";
import { legalOwner } from "@/lib/legal/owner";
import { instagramUrl } from "@/lib/site";

const linkClass = "text-muted transition-colors hover:text-navy hover:underline hover:decoration-line hover:underline-offset-4";

/** One footer for every public page: brand, three link columns, then the small print. */
export function MarketingFooter({ locale }: { locale: UiLocale }) {
  const t = footerText[locale];
  const legal = legalText[locale];
  const mail = `mailto:${legalOwner.email}?subject=NEVIO`;

  const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    {
      title: t.productTitle,
      links: [
        { label: t.demo, href: "/demo" },
        { label: t.calculators, href: "/calculadoras" },
        { label: t.guides, href: "/guias" },
        { label: t.news, href: "/novedades" },
        { label: "Newsletters", href: "/newsletter" },
        { label: t.prices, href: "/precios" },
        { label: locale === "es" ? "NEVIO o TaxDown" : "NEVIO or TaxDown", href: "/nevio-o-taxdown" },
      ],
    },
    {
      title: t.trustTitle,
      links: [
        { label: t.rules, href: "/reglas" },
        { label: t.help, href: "/ayuda" },
        { label: t.contact, href: mail, external: true },
      ],
    },
    {
      title: t.legalTitle,
      links: [
        { label: legal.privacyLink, href: "/privacy" },
        { label: legal.legalLink, href: "/legal" },
        { label: legal.termsLink, href: "/terms" },
      ],
    },
  ];

  return (
    <footer lang={locale} className="@container mt-16 border-t border-line pt-10 text-sm">
      <div className="grid grid-cols-2 gap-8 @xl:grid-cols-3 @4xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 @xl:col-span-3 @4xl:col-span-1">
          <Link href="/" aria-label="NEVIO" className="inline-flex">
            <Logo markSize={32} />
          </Link>
          <p className="mt-3 max-w-xs leading-6 text-muted">{t.tagline}</p>
          <p className="mt-1 text-muted">{t.maker}</p>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-navy hover:underline hover:underline-offset-4"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
            </svg>
            {locale === "es" ? "NEVIO en Instagram" : "NEVIO on Instagram"}
          </a>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-semibold text-navy">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a href={link.href} className={linkClass}>
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs leading-5 text-muted @3xl:flex-row @3xl:items-start @3xl:justify-between @3xl:gap-8">
        <p className="max-w-2xl">{t.disclaimer}</p>
        <p className="shrink-0">
          {t.countries}{" "}
          <a href={mail} className="font-medium text-navy hover:underline hover:underline-offset-4">
            {t.countriesAsk}
          </a>
        </p>
      </div>
    </footer>
  );
}
