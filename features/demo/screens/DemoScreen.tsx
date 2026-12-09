import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import { DemoShell } from "@/features/demo/components/DemoShell";
import {
  DemoActivity,
  DemoCalendar,
  DemoCopilot,
  DemoDocuments,
  DemoInvoices,
  DemoOverview,
  DemoSettings,
  DemoRetirement,
  DemoSavings,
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
import { shellText } from "@/lib/i18n/shell";
import { socialText } from "@/lib/i18n/social";
import { retirementText } from "@/lib/i18n/retirement";
import { savingsText } from "@/lib/i18n/savings";
import { taxesText } from "@/lib/i18n/taxes";
import { transactionsText } from "@/lib/i18n/transactions";

/** The demo screens, one per module slug, so Next.js builds them as static pages. */
export function demoStaticParams() {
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
    case "savings":
      return { eyebrow: savingsText[locale].eyebrow, intro: savingsText[locale].intro, banner: savingsText[locale].banner };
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
  ahorros: {
    es: {
      title: "Demo: lo que una autónoma podría pagar de menos",
      description: "Los ahorros que NEVIO encuentra en las cifras de una autónoma de ejemplo: plan de pensiones, cuota reducida, inicio de actividad y gastos que faltan.",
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
      description: "Así se guardan los justificantes en NEVIO, atados a cada movimiento del banco. NEVIO solo lee un documento cuando se lo pides.",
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

/**
 * Title and description of a demo screen. Spanish pages have their own SEO lines; English pages
 * take the module name and its intro. Each points to the other language.
 */
/** A search description under 155 characters: the first sentence when the intro is longer. */
function shortDescription(text: string): string {
  if (text.length <= 155) return text;
  const first = text.split(/(?<=\.)\s/)[0];
  return first.length <= 155 ? first : `${text.slice(0, 152).replace(/\s+\S*$/, "")}…`;
}

export function demoScreenMetadata(slug: string, locale: UiLocale): Metadata {
  const moduleId = moduleOfSlug(slug);
  if (!moduleId || moduleId === "overview") {
    return {};
  }
  const page = seo[slug];
  const languages = { es: `/demo/${slug}`, en: `/demo/en/${slug}` };
  if (locale === "es" && page) {
    return { title: page.es.title, description: page.es.description, alternates: { canonical: languages.es, languages }, robots: { index: true, follow: true } };
  }
  return {
    title: `Demo: ${shellText.en.modules[moduleId] ?? moduleId}`,
    description: shortDescription(moduleText(moduleId, "en").intro),
    alternates: { canonical: languages.en, languages },
    robots: { index: true, follow: true },
  };
}

/** A demo screen in one language. No cookie and no header: the page is static. */
export async function DemoScreen({ slug, locale }: { slug: string; locale: UiLocale }) {
  const moduleId = moduleOfSlug(slug);
  if (!moduleId || moduleId === "overview") {
    notFound();
  }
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
      {moduleId === "savings" ? <DemoSavings locale={locale} today={today} /> : null}
      {moduleId === "calendar" ? <DemoCalendar locale={locale} today={today} /> : null}
      {moduleId === "documents" ? <DemoDocuments locale={locale} today={today} /> : null}
      {moduleId === "copilot" ? <DemoCopilot locale={locale} today={today} /> : null}
      {moduleId === "settings" ? <DemoSettings locale={locale} today={today} /> : null}
    </>
  );
}

/** The demo overview in one language, static. */
export async function DemoOverviewScreen({ locale }: { locale: UiLocale }) {
  return (
    <DemoShell current="overview" locale={locale}>
      <OverviewBody locale={locale} />
    </DemoShell>
  );
}

/** Ana's overview, cached for an hour per language, as the other demo screens. */
async function OverviewBody({ locale }: { locale: UiLocale }) {
  "use cache";
  cacheLife("hours");
  return <DemoOverview locale={locale} today={demoDay(todayIso(new Date(), "Europe/Madrid"))} />;
}
