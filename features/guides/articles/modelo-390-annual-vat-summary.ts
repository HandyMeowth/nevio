import type { Article } from "@/features/guides/articles/types";

export const modelo390AnnualVatSummary: Article = {
  slug: "modelo-390-annual-vat-summary",
  category: "filing",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Modelo 390: the annual VAT summary, and who can skip it",
  description:
    "What Modelo 390 is, when autónomos file it for 2026, and the narrow exemption that lets some of them skip it. With the tax agency's conditions.",
  intro:
    "Modelo 390 is the annual summary of your VAT. It adds nothing to pay: it repeats, for the whole year, what your quarterly Modelo 303 returns declared. Most autónomos in the general VAT regime have to file it.",
  sections: [
    {
      heading: "When to file it",
      paragraphs: [
        "The annual summary is filed in the same period as the last VAT return of the year: from 1 to 30 January of the following year. For 2026, that is January 2027.",
        "In 2027, 30 January is a Saturday. For the fourth-quarter Modelo 303 and 130, the tax agency calendar moves the last day to Monday 1 February. Check the 2027 taxpayer calendar for the exact last day of Modelo 390.",
      ],
    },
    {
      heading: "Who can skip it",
      paragraphs: [
        "The exemption is narrow. You can skip Modelo 390 only when all of this is true: you file VAT quarterly, you are taxed only in common territory (not the Basque Country or Navarre), your activities are in the simplified VAT regime, urban property rental, or both, you keep your record books on the tax agency's site, and you fill in the extra annual boxes of your last Modelo 303 of the year.",
        "The exemption does not apply when you have no obligation to file the return of the last period of the year.",
        "An autónomo in the general VAT regime, which is the usual case for professionals and freelancers, does not meet these conditions and files Modelo 390.",
      ],
    },
    {
      heading: "What it contains",
      paragraphs: [
        "VAT charged on your sales, VAT paid on your purchases, the results of the four quarters and some data about your activity. Because it summarises the year, its figures should agree with the Modelo 303 returns you filed. A gap is a reason for the tax agency to ask questions.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "On its Taxes screen, NEVIO adds up its four Modelo 303 estimates of 2026 into the annual summary: bases and VAT by rate, deductible VAT and the result of each quarter, ready to copy into the form. It does not prepare the 390 file itself.",
      ],
    },
  ],
  limits: [
    "Monthly VAT filers, companies and special VAT regimes are not covered.",
    "The exact last day of the January 2027 window is not confirmed here: check the 2027 taxpayer calendar.",
  ],
  sources: [
    {
      title: "Manual práctico IVA 2026: modelo 390, plazo y formas de presentación",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2026/capitulo-09-declaraciones-informativas-iva-379/declaracion-resumen-anual-modelo-390/plazo-formas-presentacion.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Calendario del contribuyente 2026: otras cuestiones de interés (exoneración del modelo 390)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/recuerde/otras-cuestiones-interes.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/modelo-303", label: "Estimate my Modelo 303" },
};
