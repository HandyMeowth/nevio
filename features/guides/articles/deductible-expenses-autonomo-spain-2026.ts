import type { Article } from "@/features/guides/articles/types";

export const deductibleExpensesAutonomoSpain2026: Article = {
  slug: "deductible-expenses-autonomo-spain-2026",
  category: "saving",
  language: "en",
  checkedOn: "2026-12-07",
  title: "Deductible expenses for autónomos in Spain in 2026",
  description:
    "Which expenses lower an autónomo's income tax in 2026: the general rule, working from home, meals, health insurance, the 10% flat item and the 20% reduction for new activities. With the official figures.",
  intro:
    "Every euro of deductible expense lowers your net income, and so your income tax and your Modelo 130. This article covers income tax (IRPF) under the direct estimation method, which most autónomos use. VAT has its own rules.",
  sections: [
    {
      heading: "The general rule",
      paragraphs: [
        "An expense is deductible when it is necessary to earn your income, belongs to the year, is backed by an invoice or receipt and is recorded in your books. A personal expense does not become deductible because you paid it from your business account.",
      ],
    },
    {
      heading: "Working from home",
      paragraphs: [
        "If you use part of your home for your activity, the utilities of that home (water, gas, electricity, phone and internet) are deductible at 30% of the share of the floor area you use for work, unless you prove a different share.",
        "The tax agency's own example: a 100 m² home with 40 m² used for the activity and 5,000 EUR of utilities a year. The share is 40%, 30% of that is 12%, so 600 EUR is deductible.",
      ],
    },
    {
      heading: "Meals",
      paragraphs: [
        "Your own meals during your work are deductible when they are taken in a restaurant or similar, paid by card or another electronic means, and within the daily limits set for employees' allowances.",
        "Those limits are 26.67 EUR a day in Spain and 48.08 EUR abroad, or 53.34 EUR and 91.35 EUR when the trip includes a night away. Anything above them is not deductible.",
      ],
    },
    {
      heading: "Health insurance",
      paragraphs: [
        "Health insurance premiums you pay for yourself, your spouse and your children under 25 who live with you are deductible up to 500 EUR a year per person, or 1,500 EUR for a person with a disability.",
      ],
    },
    {
      heading: "The 10% flat item (simplified direct estimation)",
      paragraphs: [
        "In the simplified version of direct estimation, provisions and expenses that are hard to justify are covered by a flat percentage of your positive net income. You do not need receipts for it. For 2026, Real Decreto-ley 43/2026 raised it from 5% to 10% and the yearly cap from 2,000 EUR to 3,000 EUR, pending its validation by Congress.",
      ],
    },
    {
      heading: "The 20% reduction for a new activity",
      paragraphs: [
        "When you start an activity, your positive net income can be reduced by 20% in the first year with a positive result and the year after, up to 100,000 EUR of net income. It does not apply when more than half of your income comes from the person or company you worked for as an employee the year before.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO uses the expenses you mark as business to propose the figures of your Modelo 130, and points out business expenses that have no document attached. It does not decide whether an expense is deductible: that stays your decision, or your adviser's.",
      ],
    },
  ],
  limits: [
    "Vehicle, travel and other mixed-use expenses are not covered: their rules are strict and depend on proof of business use.",
    "VAT deduction follows different rules, explained in the guide on deductible VAT.",
    "The objective estimation method (módulos) and the Basque Country and Navarre are not covered.",
  ],
  sources: [
    {
      title: "Estimación directa normal: cálculo del rendimiento neto",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/3-impuesto-sobre-renta-personas-fisicas/3_4-estimacion-directa-normal/3_4_1-calculo-rendimiento-neto.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Suministros de la vivienda y gastos de manutención (Ley 6/2017), with the 100 m² example",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa/principales-novedades-tributarias-introducidas-ley-6_2017.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Reglamento del IRPF, artículo 9: dietas y gastos de manutención",
      publisher: "Boletín Oficial del Estado",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820",
      consultedOn: "2026-12-04",
    },
    {
      title: "Folleto Renta 2025, personas con discapacidad: seguro de enfermedad en estimación directa",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Folleto/Renta_2025/Folleto_Renta_2025_personas_discapacidad.pdf",
      consultedOn: "2026-12-04",
    },
    {
      title: "Estimación directa simplificada",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/eu_es/irpf/empresarios-individuales-profesionales/regimenes-determinar-rendimiento-actividad/estimacion-directa-simplificada.html",
      consultedOn: "2026-12-04",
    },
  ],
  tool: { href: "/calculadoras/modelo-130", label: "Estimate my Modelo 130" },
};
