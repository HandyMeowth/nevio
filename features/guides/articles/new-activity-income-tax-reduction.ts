import type { Article } from "@/features/guides/articles/types";

export const newActivityIncomeTaxReduction: Article = {
  slug: "new-activity-income-tax-reduction",
  category: "saving",
  language: "en",
  checkedOn: "2026-12-07",
  title: "The 20% income tax reduction for new autónomos",
  description:
    "Autónomos who start an activity in Spain can cut their taxable net income by 20% in their first two profitable years. Who qualifies, how much it saves and why you must claim it yourself.",
  intro:
    "Spain's income tax law rewards people who start an activity: in the first year with a positive net income and in the next one, 20% of that net income is left out of the tax. The tax agency does not apply it for you, so many new autónomos miss it.",
  sections: [
    {
      heading: "How it works",
      paragraphs: [
        "If you calculate your income under direct estimation (normal or simplified), you can reduce your positive net income by 20% in the first tax year it is positive and in the year after. The reduction applies to at most 100,000 EUR of net income.",
        "With 30,000 EUR of net income, that is 6,000 EUR less taxable income. At a marginal rate around 30%, it saves roughly 1,800 EUR in a year.",
      ],
    },
    {
      heading: "Who qualifies",
      paragraphs: [
        "You must not have carried on any other economic activity in the year before the start. An activity you stopped without ever making a profit does not count against you.",
        "It does not apply when more than half of your income in the year comes from the person or company you worked for as an employee the year before.",
      ],
    },
    {
      heading: "How to claim it",
      paragraphs: [
        "In the yearly income tax return (Renta), in the economic activities section, you tick the reduction for starting an activity. It is not applied to the quarterly Modelo 130 payments, so you get it back in the yearly return.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "When your registration date is recent, NEVIO's Savings screen works out what the reduction would save with your own figures. It shows it as a possibility: whether you meet the conditions stays your call.",
      ],
    },
  ],
  limits: [
    "The objective method (módulos), and the Basque Country and Navarre, are not covered.",
    "The other reductions of the net income, for irregular income or for low income, are not covered here.",
  ],
  sources: [
    {
      title: "Ley 35/2006 del IRPF, artículo 32.3",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
      consultedOn: "2026-12-07",
    },
    {
      title: "Practical Guide to Income Tax 2025: reduction in net income due to the start of an economic activity",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/en_gb/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c07-rendimientos-actividades-economicas-estimacion-directa/fase-3-determinacion-rendimiento-neto-total/reduccion-rendimiento-neto-inicio-actividad-economica.html",
      consultedOn: "2026-12-07",
    },
  ],
  tool: { href: "/demo/en/ahorros", label: "See the savings screen in the demo" },
};
