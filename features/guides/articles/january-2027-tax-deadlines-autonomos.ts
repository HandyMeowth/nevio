import type { Article } from "@/features/guides/articles/types";

export const january2027TaxDeadlinesAutonomos: Article = {
  slug: "january-2027-tax-deadlines-autonomos",
  category: "filing",
  language: "en",
  checkedOn: "2026-12-11",
  title: "January 2027 tax deadlines for autónomos in Spain",
  description:
    "The fourth quarter of 2026 and the annual summaries: which returns are due on 20 January and which on 1 February 2027, and what to prepare in December.",
  intro:
    "January is the busiest month of the year for an autónomo: the fourth quarter of 2026 and the annual VAT summary are all due within a few weeks. Two dates matter.",
  sections: [
    {
      heading: "Until 20 January 2027",
      paragraphs: [
        "Modelo 111, if you withheld income tax from professionals or employees in the fourth quarter. Modelo 115, if you rent business premises and withheld tax from the landlord. If neither applies to you, you file neither.",
      ],
    },
    {
      heading: "Until 1 February 2027",
      paragraphs: [
        "Modelo 303, the VAT of the fourth quarter, and Modelo 130, the income tax instalment, if you are in estimación directa. Modelo 390, the annual VAT summary of 2026. Modelo 349, if you invoiced businesses in other EU countries in the quarter.",
        "If you filed Modelo 111 or 115 during 2026, their annual summaries too: Modelo 190 and Modelo 180.",
        "The usual deadline is 30 January, and 31 January for the 190 and 180 summaries. In 2027 those days are a Saturday and a Sunday, so everything moves to Monday 1 February.",
      ],
    },
    {
      heading: "What to prepare in December",
      paragraphs: [
        "Check that every business movement of the year has its VAT stated and every expense its invoice. Gather the invoices you issued in the fourth quarter, and keep the receipts of the Social Security contribution: they are a deductible expense.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO lists only the returns you file, reminds you 15 and 3 days before each deadline, works out your Modelos 303, 130 and 390 with the rule behind each box, and prepares the files to import on the Sede.",
      ],
    },
  ],
  limits: [
    "With direct debit, the deadlines end a few days earlier: check the AEAT calendar.",
    "Large companies and monthly filers follow other dates.",
  ],
  sources: [
    {
      title: "2026 calendar, until 1 February 2027",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
      consultedOn: "2026-12-07",
    },
    {
      title: "Calendario del contribuyente 2025 (fourth quarter returns in January)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Calendario_Contribuyente/Anyos_anteriores/Calendario_del_contribuyente_2025_es_es.pdf",
      consultedOn: "2026-12-07",
    },
    {
      title: "Taxpayer calendar: annual summaries 180 and 190",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/calendario-anual/febrero/hasta-2-febrero.html",
      consultedOn: "2026-12-11",
    },
  ],
  tool: { href: "/calculadoras/modelo-303", label: "Estimate your Modelo 303" },
};
