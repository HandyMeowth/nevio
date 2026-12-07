import type { Article } from "@/features/guides/articles/types";

export const howToPayLessTaxAsAutonomoInSpain: Article = {
  slug: "how-to-pay-less-tax-as-autonomo-in-spain",
  category: "saving",
  language: "en",
  checkedOn: "2026-12-07",
  title: "How to pay less tax as an autónomo in Spain, legally, in 2026",
  description:
    "Seven savings Spanish law gives autónomos in 2026: the 10% flat item, a self-employed pension plan, the 20% reduction for new activities, the 80 EUR contribution, deductible expenses, family tax credits and regional credits.",
  intro:
    "Most autónomos overpay not because they do anything wrong, but because they do not claim what the law already gives them. Here are the savings that apply to most of them in 2026, each with its official source.",
  sections: [
    {
      heading: "1. The flat item of simplified direct estimation",
      paragraphs: [
        "In the simplified version of direct estimation, a share of your net income is deducted for hard-to-document expenses, with no receipts. For 2026 it is 10%, up to 3,000 EUR a year, after Real Decreto-ley 43/2026, pending its validation by Congress. It is the default method: you only lose it if you opted out.",
      ],
    },
    {
      heading: "2. A self-employed pension plan",
      paragraphs: [
        "Contributions to pension plans reduce your income tax base: 1,500 EUR a year in any plan, plus 4,250 EUR in a simplified employment plan for the self-employed (PPES), never more than 30% of your net income. The contribution has to be paid by 31 December.",
      ],
    },
    {
      heading: "3. The 20% reduction for a new activity",
      paragraphs: [
        "In your first year with a positive net income and the next, 20% of it is left out of the tax, on at most 100,000 EUR, if you had no other activity the year before. You claim it in the yearly return.",
      ],
    },
    {
      heading: "4. The 80 EUR contribution",
      paragraphs: [
        "New autónomos can pay 80 EUR a month to the Social Security for 12 months, instead of the contribution of their bracket. It is asked for when you register.",
      ],
    },
    {
      heading: "5. Expenses you forget",
      paragraphs: [
        "Phone and internet, software, your adviser, professional insurance and, when you work from home, 30% of the share of the utilities that matches the part of the home you use. Each one needs an invoice in your name.",
      ],
    },
    {
      heading: "6. Family tax credits",
      paragraphs: [
        "Up to 1,200 EUR a year per child under three for working mothers, plus up to 1,000 EUR for nursery fees; 1,200 EUR for a large family (2,400 EUR in the special category); 1,200 EUR per dependant with a disability. They come off the result of the return, even when it is a refund.",
      ],
    },
    {
      heading: "7. Your region's credits",
      paragraphs: [
        "Each autonomous community adds its own income tax credits, for rent, births, nursery, studies and more. The tax agency publishes the full list by community every year.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO's Savings screen checks your own figures against each of these rules and shows what each one would save you this year, with the official source.",
      ],
    },
  ],
  limits: [
    "This is general information, not tax advice. Each saving has conditions that the linked sources describe in full.",
    "The objective method (módulos), and the Basque Country and Navarre, are not covered.",
  ],
  sources: [
    {
      title: "Measures of Real Decreto-ley 43/2026 (25 November 2026)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/noviembre/25/medidas-tributarias-introducidas-real-decreto-432026.html",
      consultedOn: "2026-12-07",
    },
    {
      title: "Ley 35/2006 del IRPF (artículos 32.3, 51, 52, 81 y 81 bis)",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
      consultedOn: "2026-12-07",
    },
    {
      title: "Reducciones y bonificaciones a la cotización: cuota reducida del artículo 38 ter.1 de la LETA (documento 142496)",
      publisher: "Seguridad Social",
      url: "https://www.seg-social.es/descarga/es/142496",
      consultedOn: "2026-12-02",
    },
    {
      title: "Suministros de la vivienda y gastos de manutención (Ley 6/2017)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa/principales-novedades-tributarias-introducidas-ley-6_2017.html",
      consultedOn: "2026-12-04",
    },
    {
      title: "Manual práctico de Renta 2025. Parte 2: guía de deducciones autonómicas",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/guia-deducciones-autonomicas.html",
      consultedOn: "2026-12-07",
    },
  ],
  tool: { href: "/demo/en/ahorros", label: "See the savings screen in the demo" },
};
