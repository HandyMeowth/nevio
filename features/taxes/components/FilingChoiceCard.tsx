import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, PlayCircle, ShieldCheck, UserCheck } from "lucide-react";
import { productVideos } from "@/features/marketing/videos";
import { gestorPartner } from "@/features/gestor/partner";
import { importGuidePublished } from "@/features/guides/import-guide-flag";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Tres maneras de presentar",
    video: (duration: string) => `Verlo en vídeo (${duration})`,
    partnerTitle: (name: string) => `Con ${name}, gestoría colaboradora`,
    partnerBody: (name: string, percent: number, months: number) => `${name}, Colaborador Social de la AEAT, revisa tus cifras y presenta por ti, con un ${percent} % de descuento en sus servicios recurrentes durante ${months} meses. También en inglés, con el asesoramiento por escrito.`,
    partnerLink: "Pedir que me escriban",
    selfTitle: "Tú mismo, con la guía",
    selfBody: "Importas el fichero de NEVIO en la Sede, lo validas y lo firmas con Cl@ve o tu certificado. Te guiamos paso a paso, y tú eres responsable de lo que presentas.",
    selfLink: "Ver la guía paso a paso",
    gestorTitle: "Con tu propio gestor",
    gestorBody: "Envíale el dossier del trimestre, con los libros registro, las facturas y los modelos, o dale acceso de solo lectura a tus cifras.",
    dossierLink: "Descargar el dossier",
    accessLink: "Dar acceso a tu gestor",
  },
  en: {
    title: "Three ways to file",
    video: (duration: string) => `Watch the video (${duration})`,
    partnerTitle: (name: string) => `With ${name}, our partner gestoría`,
    partnerBody: (name: string, percent: number, months: number) => `${name}, an AEAT Colaborador Social, checks your figures and files for you, with ${percent}% off their recurring services for ${months} months. In English too, with advice given in writing.`,
    partnerLink: "Ask them to write to me",
    selfTitle: "Yourself, with the guide",
    selfBody: "You import the NEVIO file on the Sede, validate it and sign it with Cl@ve or your certificate. We guide you step by step, and you are responsible for what you file.",
    selfLink: "See the step-by-step guide",
    gestorTitle: "With your own gestor",
    gestorBody: "Send them the quarter's dossier, with the record books, the invoices and the returns, or give them read-only access to your figures.",
    dossierLink: "Download the dossier",
    accessLink: "Give your gestor access",
  },
} as const;

const linkClass = "inline-flex items-center gap-1 text-sm font-semibold text-brand-action";

/** The end of the journey on Taxes: file alone with the guide, through the partner gestoría, or hand the quarter to one's own gestor. */
export function FilingChoiceCard({ locale, settingsHref }: { locale: UiLocale; settingsHref: string }) {
  if (!importGuidePublished) return null;
  const t = text[locale];
  return (
    <section aria-labelledby="filing-choice" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 id="filing-choice" className="text-lg font-semibold text-ink">{t.title}</h2>
        <a href={productVideos[locale].ways.src} target="_blank" rel="noopener" className={linkClass}>
          <PlayCircle aria-hidden="true" className="h-4 w-4" />
          {t.video(productVideos[locale].ways.duration)}
        </a>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <article className="flex flex-col rounded-card border border-line p-4">
          <UserCheck aria-hidden="true" className="h-5 w-5 text-brand-action" />
          <h3 className="mt-2 font-semibold text-ink">{t.selfTitle}</h3>
          <p className="mt-1 text-sm leading-6 text-muted">{t.selfBody}</p>
          <Link href="/guias/presentar-modelo-303-con-fichero" className={`mt-auto pt-3 ${linkClass}`}>
            {t.selfLink}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </article>
        <article className="flex flex-col rounded-card border border-[#16a34a]/30 bg-[#16a34a]/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-[#15803d]" />
            {/* In a narrow card the logo shrinks in proportion instead of crossing the card's edge. Never stretched. */}
            <span className="flex min-w-0 flex-1 justify-end">
              <Image src={gestorPartner.logo.src} alt="Ayuda T Pymes" width={gestorPartner.logo.width} height={gestorPartner.logo.height} unoptimized className="h-auto max-h-5 w-auto max-w-full" />
            </span>
          </div>
          <h3 className="mt-2 font-semibold text-ink">{t.partnerTitle(gestorPartner.name)}</h3>
          <p className="mt-1 text-sm leading-6 text-muted">{t.partnerBody(gestorPartner.name, gestorPartner.discountPercent, gestorPartner.months)}</p>
          <a href="#gestor" className={`mt-auto pt-3 ${linkClass}`}>
            {t.partnerLink}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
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
