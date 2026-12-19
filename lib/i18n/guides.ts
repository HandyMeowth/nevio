import type { UiLocale } from "@/lib/i18n/locale";

export type GuidesText = {
  eyebrow: string;
  indexTitle: string;
  indexDescription: string;
  indexIntro: string;
  checkedOn: (date: string) => string;
  ctaNote: string;
  limitsTitle: string;
  sourcesTitle: string;
  consulted: (date: string) => string;
  home: string;
  all: string;
  calculators: string;
  guidesHeading: string;
  articlesHeading: string;
  articlesIntro: string;
  /** Shown on an article when the reader's language is not English. */
  englishTag: string;
  categories: Record<"moving" | "living" | "start" | "filing" | "saving" | "news", string>;
  articleCheckedOn: (date: string) => string;
  search: { label: string; topics: string; read: string; all: string; placeholder: string; clear: string; results: (count: number) => string; empty: string };
};

export const guidesText: Record<UiLocale, GuidesText> = {
  en: {
    eyebrow: "Guides",
    indexTitle: "Guides for the self-employed in Spain, with official sources",
    indexDescription:
      "Short guides for self-employed people in Spain: working while employed, the reduced contribution and the yearly tax return. Every figure with its official source and the day it was checked.",
    indexIntro: "Short and dated. Every figure comes from a public NEVIO rule, with its official source.",
    checkedOn: (date) => `Guide · checked on ${date}`,
    ctaNote: "Free, no account needed. The rules NEVIO uses are public on the rules page.",
    limitsTitle: "What this guide does not cover",
    sourcesTitle: "Official sources",
    consulted: (date) => `consulted on ${date}`,
    home: "NEVIO home",
    all: "All guides",
    calculators: "Calculators",
    guidesHeading: "Guides",
    articlesHeading: "Articles",
    articlesIntro: "Longer reads on settling in, filing and paying the right amount. Each one with its official sources and the day they were read.",
    englishTag: "In English",
    categories: {
      moving: "Moving to Spain",
      living: "Living in Spain",
      start: "Getting started",
      filing: "Filing",
      saving: "Paying the right amount",
      news: "Law changes",
    },
    articleCheckedOn: (date) => `Article · sources checked on ${date}`,
    search: {
      label: "Search the guides and articles",
      topics: "Topics",
      read: "Read",
      all: "Everything",
      placeholder: "VAT, Modelo 130, Beckham Law, deductible expenses...",
      clear: "Clear the search",
      results: (count) => (count === 1 ? "1 result" : `${count} results`),
      empty: "Nothing matches. Try another word, such as IVA, 303 or cuota.",
    },
  },
  es: {
    eyebrow: "Guías",
    indexTitle: "Guías para autónomos, con fuentes oficiales",
    indexDescription:
      "Guías cortas para autónomos en España: pluriactividad, cuota reducida y declaración de la Renta. Cada cifra con su fuente oficial y su fecha de comprobación.",
    indexIntro: "Cortas y fechadas. Cada cifra sale de una regla pública de NEVIO, con su fuente oficial.",
    checkedOn: (date) => `Guía · comprobada el ${date}`,
    ctaNote: "Gratis y sin cuenta. Las reglas que usa NEVIO son públicas en la página de reglas.",
    limitsTitle: "Lo que esta guía no cubre",
    sourcesTitle: "Fuentes oficiales",
    consulted: (date) => `consultada el ${date}`,
    home: "Inicio de NEVIO",
    all: "Todas las guías",
    calculators: "Calculadoras",
    guidesHeading: "Guías",
    articlesHeading: "Artículos (en inglés)",
    articlesIntro: "Lecturas más largas para instalarte, declarar y pagar lo justo, escritas en inglés. Cada una con sus fuentes oficiales y la fecha en que se consultaron.",
    englishTag: "En inglés",
    categories: {
      moving: "Venir a España",
      living: "Vivir en España",
      start: "Empezar",
      filing: "Declarar",
      saving: "Pagar lo justo",
      news: "Cambios de ley",
    },
    articleCheckedOn: (date) => `Article · sources checked on ${date}`,
    search: {
      label: "Busca en las guías y los artículos",
      topics: "Temas",
      read: "Leer",
      all: "Todo",
      placeholder: "IVA, Modelo 130, Ley Beckham, gastos deducibles...",
      clear: "Borrar la búsqueda",
      results: (count) => (count === 1 ? "1 resultado" : `${count} resultados`),
      empty: "No hay resultados. Prueba con otra palabra, como IVA, 303 o cuota.",
    },
  },
};
