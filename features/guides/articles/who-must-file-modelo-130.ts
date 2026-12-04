import type { Article } from "@/features/guides/articles/types";

export const whoMustFileModelo130: Article = {
  slug: "who-must-file-modelo-130",
  category: "filing",
  language: "en",
  checkedOn: "2026-12-04",
  title: "Modelo 130: who has to file it, and the 70% rule",
  description:
    "Modelo 130 is the quarterly income tax payment of autónomos under direct estimation. Who files it, who is exempt because most of their income already had withholding, and how the rule works in your first year.",
  intro:
    "Modelo 130 is how autónomos pay their income tax (IRPF) in advance, four times a year. Many professionals never file it, because their clients already withhold tax on their invoices. Whether you are one of them depends on a single percentage.",
  sections: [
    {
      heading: "Who files it",
      paragraphs: [
        "Autónomos who calculate their income under direct estimation, normal or simplified. Those under the objective method (módulos) file Modelo 131 instead.",
      ],
    },
    {
      heading: "The 70% rule for professionals",
      paragraphs: [
        "If your activity is professional, you do not have to file Modelo 130 when, in the previous calendar year, at least 70% of the income from that activity was subject to withholding or payment on account.",
        "In practice: a professional who invoices mostly Spanish businesses, which withhold IRPF on each invoice, is often exempt. A professional who invoices private clients or clients abroad, where nobody withholds, usually files it.",
      ],
    },
    {
      heading: "In your first year",
      paragraphs: [
        "When you start an activity, there is no previous year to look at. The 70% is then measured on the income of the quarter the payment refers to.",
      ],
    },
    {
      heading: "Businesses, not professionals",
      paragraphs: [
        "The 70% rule above is for professional activities. Business activities (empresariales) under direct estimation file Modelo 130 as a rule. Farming activities have their own 70% rule.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO estimates your Modelo 130 from your bank movements and shows each box with the rule behind it. Whether you must file it stays your call, based on the 70% rule above.",
      ],
    },
  ],
  limits: [
    "Whether an activity is professional or business is set by its activity code (epígrafe del IAE): check yours.",
    "The objective method (módulos, Modelo 131), and the Basque Country and Navarre, are not covered.",
  ],
  sources: [
    {
      title: "Modelo 130, instrucciones",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/impuestos-tasas/impuesto-sobre-renta-personas-fisicas/modelo-130-irpf______esionales-estimacion-directa-fraccionado_/instrucciones.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Folleto actividades económicas: pagos fraccionados",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/3-impuesto-sobre-renta-personas-fisicas/3_7-pagos-fraccionados.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/modelo-130", label: "Estimate my Modelo 130" },
};
