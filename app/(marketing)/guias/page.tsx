import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GuideShell } from "@/components/marketing/GuideShell";
import { guides } from "@/features/guides/guides";
import { requestLocale } from "@/lib/i18n/request";

const title = "Guías para autónomos, con fuentes oficiales";

export const metadata: Metadata = {
  title,
  description: "Guías cortas para autónomos en España: pluriactividad, cuota reducida y declaración de la Renta. Cada cifra con su fuente oficial y su fecha de comprobación.",
  alternates: { canonical: "/guias" },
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
  return (
    <GuideShell locale={locale} title={title}>
      <header>
        <p className="text-sm font-medium text-muted">Guías</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{title}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">Cortas y fechadas. Cada cifra sale de una regla pública de NEVIO, con su fuente oficial.</p>
      </header>
      <ul className="space-y-4">
        {guides(locale).map((guide) => (
          <li key={guide.slug} className="rounded-card border border-line bg-surface p-5 shadow-card">
            <h2 className="text-xl font-bold tracking-tight text-navy">
              <Link href={`/guias/${guide.slug}`} className="underline decoration-line underline-offset-4">
                {guide.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">{guide.description}</p>
          </li>
        ))}
      </ul>
    </GuideShell>
  );
}
