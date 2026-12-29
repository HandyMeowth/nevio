import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Check, FileText, UserCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { gestorPartner } from "@/features/gestor/partner";
import { productVideos } from "@/features/marketing/videos";

export const metadata: Metadata = {
  title: {
    absolute: "NEVIO : vos impôts d'autónomo en Espagne, sans payer trop",
  },
  description:
    "NEVIO classe vos mouvements bancaires, prépare vos modèles 303 et 130 et vous dit combien mettre de côté. Application en espagnol et en anglais, support en français.",
  alternates: { canonical: "/fr" },
  robots: { index: true, follow: true },
};

/** The three ways to file, with a French voice and French captions over the English demo (29 December 2026). */
const waysVideo = { src: "/videos/nevio-tres-maneras-fr.mp4", poster: productVideos.en.ways.poster };
/** The full demo tour with a French voice and French captions, filmed on the English demo on 29 December 2026. */
const demoVideo = { src: "/videos/nevio-demo-fr.mp4", poster: productVideos.en.demo.poster };
const demoCaption = "La démo en français, en deux minutes";
const waysCaption = "Trois façons de déclarer, en une minute";

export default function FrenchHomePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <FrenchHomeContent />
    </Suspense>
  );
}

function FrenchHomeContent() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale="fr" />
      <MarketingHeader createAccount="Créer un compte" signIn="Se connecter" demo="Démo" locale="en" />

      <main id="main" lang="fr">
        <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-white via-lavender to-brand-soft px-5 py-8 shadow-card sm:mt-8 sm:px-10 sm:py-10 lg:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-brand-soft blur-2xl" />
          <div className="relative">
            <div className="mt-5 hidden sm:block">
              <Logo markSize={64} />
            </div>
            <h1 className="mt-5 max-w-xl text-[1.75rem] font-semibold leading-[1.12] tracking-tight text-navy sm:mt-6 sm:text-5xl">
              Vos impôts d&apos;autónomo en Espagne, sans payer trop
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted sm:mt-5 sm:text-lg sm:leading-8">
              NEVIO classe vos mouvements bancaires, prépare vos modèles 303 et 130 et vous dit combien mettre de côté chaque mois.
            </p>
            <p className="mt-4 text-sm font-medium text-muted">
              Gratuit pour commencer. Plan NEVIO à 9,90 EUR par mois ou 99 EUR par an, sans engagement.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/sign-up" className={buttonClassName("primary", "h-12 px-7 text-base bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
                Créer un compte gratuit
              </Link>
              <Link href="/demo/en" className={buttonClassName("secondary", "h-12 px-7 text-base")}>
                Voir la démo
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="know-heading" className="mt-12 rounded-[2rem] border border-line bg-surface p-6 shadow-card sm:p-10">
          <h2 id="know-heading" className="text-3xl font-semibold tracking-tight text-navy">
            Bon à savoir
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            L&apos;application est en espagnol et en anglais. Les termes fiscaux restent ceux de l&apos;AEAT (modelo 303, modelo 130). Le support, lui, vous répond en français : c&apos;est Benoit, français et autónomo à Barcelone, qui a créé NEVIO.
          </p>
        </section>

        <figure className="mx-auto mt-12 max-w-3xl">
          <figcaption className="text-sm font-semibold text-navy">{demoCaption}</figcaption>
          <div className="mt-3 overflow-hidden rounded-3xl border border-line bg-navy shadow-card">
            <video src={demoVideo.src} poster={demoVideo.poster} controls preload="none" playsInline aria-label={demoCaption} className="aspect-video w-full" />
          </div>
        </figure>

        <section aria-labelledby="does-heading" className="mt-16">
          <h2 id="does-heading" className="text-3xl font-bold tracking-tight text-navy">
            Ce que fait NEVIO
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              "Vous importez le fichier CSV de votre banque : NEVIO classe chaque mouvement.",
              "Vos modèles 303 (TVA) et 130 (acompte d'impôt sur le revenu) sont calculés à partir de vos chiffres.",
              "Vous savez combien mettre de côté avant chaque échéance.",
              "Vos factures et vos rappels d'échéances sont au même endroit.",
            ].map((item) => (
              <li key={item} className="rounded-3xl border border-line bg-surface p-6 shadow-card">
                <p className="flex gap-2 text-sm leading-6 text-ink">
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-brand-action" />
                  <span>{item}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="does-not-heading" className="mt-16">
          <h2 id="does-not-heading" className="text-3xl font-bold tracking-tight text-navy">
            Ce que NEVIO ne fait pas
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">
            NEVIO ne dépose pas vos déclarations et ne donne pas de conseil fiscal. Il prépare le fichier officiel de vos modèles 303 et 130 : vous l&apos;importez sur le site de l&apos;AEAT, vous le vérifiez et vous le signez.
          </p>
        </section>

        <section id="gestor" aria-labelledby="ways-heading" className="mt-16 scroll-mt-6">
          <h2 id="ways-heading" className="text-3xl font-bold tracking-tight text-navy">
            Trois façons de déclarer
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-action">
                <FileText aria-hidden="true" strokeWidth={2.25} className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm leading-6 text-ink">Seul : vous importez le fichier préparé par NEVIO sur le site de l&apos;AEAT.</p>
            </div>
            <div className="rounded-3xl border border-[#16a34a]/30 bg-[#16a34a]/5 p-6 shadow-card">
              <div className="flex items-center justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16a34a]/10 text-[#15803d]">
                  <UserCheck aria-hidden="true" strokeWidth={2.25} className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-sm leading-6 text-ink">
                Avec Ayuda T Pymes, gestoría partenaire et Colaborador Social de la AEAT : ils révisent et déposent pour vous, avec {gestorPartner.discountPercent} % de remise pendant {gestorPartner.months} mois pour les utilisateurs de NEVIO.
              </p>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-action">
                <FileText aria-hidden="true" strokeWidth={2.25} className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm leading-6 text-ink">Avec votre propre gestor : vous lui transmettez le dossier préparé par NEVIO.</p>
            </div>
          </div>
          <figure className="mx-auto mt-8 max-w-3xl">
            <figcaption className="text-sm font-semibold text-navy">{waysCaption}</figcaption>
            <div className="mt-3 overflow-hidden rounded-3xl border border-line bg-navy shadow-card">
              <video src={waysVideo.src} poster={waysVideo.poster} controls preload="none" playsInline aria-label={waysCaption} className="aspect-video w-full" />
            </div>
          </figure>
        </section>

        <section aria-labelledby="free-heading" className="mt-16 rounded-3xl border border-line bg-brand-soft/60 p-6 shadow-card">
          <h2 id="free-heading" className="text-2xl font-bold tracking-tight text-navy">
            Gratuit pour commencer
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink">
            L&apos;import, les estimations, les factures et les rappels sont gratuits. Le plan NEVIO ajoute les fichiers pour l&apos;AEAT, la lecture de documents, l&apos;envoi des factures par e-mail et NEVIO AI, pour 9,90 EUR par mois ou 99 EUR par an, sans engagement.
          </p>
          <Link href="/sign-up" className={buttonClassName("primary", "mt-5 h-12 px-7 text-base bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
            Créer un compte gratuit
          </Link>
        </section>
      </main>

      <MarketingFooter locale="en" />
    </div>
  );
}
