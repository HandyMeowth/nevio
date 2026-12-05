import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { AppLoading } from "@/components/layout/AppLoading";
import { DemoShell } from "@/features/demo/components/DemoShell";
import {
  DemoActivity,
  DemoCalendar,
  DemoCopilot,
  DemoDocuments,
  DemoInvoices,
  DemoSettings,
  DemoRetirement,
  DemoSocialSecurity,
  DemoTaxes,
  DemoTransactions,
} from "@/features/demo/components/DemoSections";
import { demoDay } from "@/features/demo/sample";
import { demoModules, moduleOfSlug, type DemoModuleId } from "@/features/demo/modules";
import { todayIso } from "@/features/taxes/calendar";
import { activityText } from "@/lib/i18n/activity";
import { copilotText } from "@/lib/i18n/copilot";
import { documentsText } from "@/lib/i18n/documents";
import { settingsText } from "@/lib/i18n/settings";
import { demoPerson } from "@/lib/i18n/demo";
import { invoicesText } from "@/lib/i18n/invoices";
import type { UiLocale } from "@/lib/i18n/locale";
import type { ProductModuleId } from "@/lib/modules";
import { requestLocale } from "@/lib/i18n/request";
import { shellText } from "@/lib/i18n/shell";
import { socialText } from "@/lib/i18n/social";
import { retirementText } from "@/lib/i18n/retirement";
import { taxesText } from "@/lib/i18n/taxes";
import { transactionsText } from "@/lib/i18n/transactions";

type Params = Promise<{ slug: string }>;

/** The six demo screens, so Next.js builds them as static pages. */
export function generateStaticParams() {
  return Object.values(demoModules)
    .filter((slug) => slug !== "")
    .map((slug) => ({ slug }));
}

/** The eyebrow, intro and banner of a module, taken from the same dictionaries the signed-in page uses. */
function moduleText(moduleId: DemoModuleId, locale: UiLocale): { eyebrow: string; intro: string; banner?: string } {
  switch (moduleId) {
    case "activity":
      return { eyebrow: activityText[locale].eyebrow, intro: activityText[locale].intro };
    case "transactions":
      return { eyebrow: transactionsText[locale].page.eyebrow, intro: transactionsText[locale].page.intro };
    case "invoices":
      return { eyebrow: invoicesText[locale].eyebrow, intro: invoicesText[locale].intro };
    case "taxes":
      return { eyebrow: taxesText[locale].page.eyebrow, intro: taxesText[locale].page.intro, banner: taxesText[locale].page.banner };
    case "social-security":
      return { eyebrow: socialText[locale].reta.eyebrow, intro: socialText[locale].reta.intro, banner: socialText[locale].reta.banner };
    case "retirement":
      return { eyebrow: retirementText[locale].eyebrow, intro: retirementText[locale].intro, banner: retirementText[locale].banner };
    case "calendar":
      return { eyebrow: socialText[locale].calendar.eyebrow, intro: socialText[locale].calendar.intro };
    case "documents":
      return { eyebrow: documentsText[locale].eyebrow, intro: documentsText[locale].intro };
    case "copilot":
      return { eyebrow: copilotText[locale].eyebrow, intro: copilotText[locale].intro };
    case "settings":
      return { eyebrow: settingsText[locale].eyebrow, intro: settingsText[locale].profile.lede };
    default:
      return { eyebrow: "", intro: "" };
  }
}

const seo: Record<string, { es: { title: string; description: string } }> = {
  actividad: {
    es: {
      title: "Demo: ingresos y gastos mes a mes de una autónoma",
      description: "Mira la actividad de un año completo en NEVIO: ingresos, gastos y resultado mes a mes, con datos de ejemplo y sin cuenta.",
    },
  },
  movimientos: {
    es: {
      title: "Demo: movimientos bancarios clasificados",
      description: "Así se ven los movimientos de un autónomo en NEVIO: categoría, actividad, IVA y retención, con datos de ejemplo y sin cuenta.",
    },
  },
  facturas: {
    es: {
      title: "Demo: facturas emitidas y cobros",
      description: "Las facturas de una autónoma ficticia en NEVIO: base, IVA, retención del 15 % y estado de cobro. Sin cuenta.",
    },
  },
  impuestos: {
    es: {
      title: "Demo: Modelo 130 y Modelo 303 calculados",
      description: "Mira el Modelo 130 y el Modelo 303 de un trimestre calculados por NEVIO, casilla a casilla y con la fuente de cada regla. Sin cuenta.",
    },
  },
  jubilacion: {
    es: {
      title: "Demo: la jubilación de una autónoma, con su pensión estimada",
      description: "Mira cuánto podría cobrar de pensión una autónoma, qué cuesta subir la base y cuánto IRPF ahorra un plan de pensiones de autónomos, con datos de ejemplo.",
    },
  },
  "seguridad-social": {
    es: {
      title: "Demo: cuota de autónomos 2026",
      description: "Calcula el tramo de cotización del RETA para 2026 desde el rendimiento neto, con la cuota reducida y la pluriactividad explicadas.",
    },
  },
  calendario: {
    es: {
      title: "Demo: calendario de plazos fiscales",
      description: "Los próximos plazos del Modelo 130, 303 y de la declaración anual, con la fuente oficial de cada fecha.",
    },
  },
  justificantes: {
    es: {
      title: "Demo: facturas y tickets junto a los movimientos",
      description: "Así se guardan los justificantes en NEVIO, atados a cada movimiento del banco. NEVIO guarda el archivo y no lo lee.",
    },
  },
  "nevio-ai": {
    es: {
      title: "Demo: NEVIO AI explica tus cifras",
      description: "Una pregunta y una respuesta reales de NEVIO AI sobre el IVA del trimestre. Explica la cifra calculada: no calcula impuestos y no presenta nada.",
    },
  },
  ajustes: {
    es: {
      title: "Demo: la cuenta de un autónomo en NEVIO",
      description: "Los ajustes de una autónoma ficticia en NEVIO: idioma, país, zona horaria y plan.",
    },
  },
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const page = seo[slug];
  if (!page) {
    return {};
  }
  return {
    title: page.es.title,
    description: page.es.description,
    alternates: { canonical: `/demo/${slug}` },
    robots: { index: true, follow: true },
  };
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Params }) {
  const { slug } = await params;
  const moduleId = moduleOfSlug(slug);
  if (!moduleId || moduleId === "overview") {
    notFound();
  }
  const locale = await requestLocale();
  const text = moduleText(moduleId, locale);
  const title = shellText[locale].modules[moduleId] ?? moduleId;
  return (
    <DemoShell
      current={moduleId}
      locale={locale}
      eyebrow={text.eyebrow}
      title={title}
      intro={`${text.intro} ${locale === "es" ? `Datos de ${demoPerson}.` : `${demoPerson}'s figures.`}`}
      banner={text.banner}
    >
      <DemoBody moduleId={moduleId} locale={locale} />
    </DemoShell>
  );
}

/**
 * The screen itself, cached for an hour per screen and language: every visitor gets the same
 * computed figures, so a tab change no longer waits for the estimates to run again. The demo
 * day is read inside the cache, so it moves on with the hour.
 */
async function DemoBody({ moduleId, locale }: { moduleId: ProductModuleId; locale: UiLocale }) {
  "use cache";
  cacheLife("hours");
  const today = demoDay(todayIso(new Date(), "Europe/Madrid"));
  return (
    <>
      {moduleId === "activity" ? <DemoActivity locale={locale} today={today} /> : null}
      {moduleId === "transactions" ? <DemoTransactions locale={locale} today={today} /> : null}
      {moduleId === "invoices" ? <DemoInvoices locale={locale} today={today} /> : null}
      {moduleId === "taxes" ? <DemoTaxes locale={locale} today={today} /> : null}
      {moduleId === "social-security" ? <DemoSocialSecurity locale={locale} today={today} /> : null}
      {moduleId === "retirement" ? <DemoRetirement locale={locale} today={today} /> : null}
      {moduleId === "calendar" ? <DemoCalendar locale={locale} today={today} /> : null}
      {moduleId === "documents" ? <DemoDocuments locale={locale} today={today} /> : null}
      {moduleId === "copilot" ? <DemoCopilot locale={locale} today={today} /> : null}
      {moduleId === "settings" ? <DemoSettings locale={locale} today={today} /> : null}
    </>
  );
}
