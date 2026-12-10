import Link from "next/link";
import { ArrowRight, Briefcase, UserCheck } from "lucide-react";
import { importGuidePublished } from "@/features/guides/import-guide-flag";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Dos maneras de presentar",
    selfTitle: "Tú mismo, con la guía",
    selfBody: "Importas el fichero de NEVIO en la Sede, lo validas y lo firmas con Cl@ve o tu certificado. Te guiamos paso a paso, y tú eres responsable de lo que presentas.",
    selfLink: "Ver la guía paso a paso",
    gestorTitle: "Con tu gestor",
    gestorBody: "Envíale el dossier del trimestre, con los libros registro, las facturas y los modelos, o dale acceso de solo lectura a tus cifras.",
    dossierLink: "Descargar el dossier",
    accessLink: "Dar acceso a tu gestor",
  },
  en: {
    title: "Two ways to file",
    selfTitle: "Yourself, with the guide",
    selfBody: "You import the NEVIO file on the Sede, validate it and sign it with Cl@ve or your certificate. We guide you step by step, and you are responsible for what you file.",
    selfLink: "See the step-by-step guide",
    gestorTitle: "With your gestor",
    gestorBody: "Send them the quarter's dossier, with the record books, the invoices and the returns, or give them read-only access to your figures.",
    dossierLink: "Download the dossier",
    accessLink: "Give your gestor access",
  },
} as const;

const linkClass = "inline-flex items-center gap-1 text-sm font-semibold text-brand-action";

/** The end of the journey on Taxes: file alone with the guide, or hand the quarter to a gestor. */
export function FilingChoiceCard({ locale, settingsHref }: { locale: UiLocale; settingsHref: string }) {
  if (!importGuidePublished) return null;
  const t = text[locale];
  return (
    <section aria-labelledby="filing-choice" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 id="filing-choice" className="text-lg font-semibold text-ink">{t.title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <article className="flex flex-col rounded-card border border-line p-4">
          <UserCheck aria-hidden="true" className="h-5 w-5 text-brand-action" />
          <h3 className="mt-2 font-semibold text-ink">{t.selfTitle}</h3>
          <p className="mt-1 text-sm leading-6 text-muted">{t.selfBody}</p>
          <Link href="/guias/presentar-modelo-303-con-fichero" className={`mt-auto pt-3 ${linkClass}`}>
            {t.selfLink}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </article>
        <article className="flex flex-col rounded-card border border-line p-4">
          <Briefcase aria-hidden="true" className="h-5 w-5 text-brand-action" />
          <h3 className="mt-2 font-semibold text-ink">{t.gestorTitle}</h3>
          <p className="mt-1 text-sm leading-6 text-muted">{t.gestorBody}</p>
          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3">
            <a href="#detalle-libros" className={linkClass}>
              {t.dossierLink}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <Link href={settingsHref} className={linkClass}>
              {t.accessLink}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
