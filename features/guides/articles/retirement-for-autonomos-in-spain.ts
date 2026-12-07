import type { Article } from "@/features/guides/articles/types";

export const retirementForAutonomosInSpain: Article = {
  slug: "retirement-for-autonomos-in-spain",
  category: "saving",
  language: "en",
  checkedOn: "2026-12-05",
  title: "Retirement for autónomos in Spain: your pension and the PPES plan",
  description:
    "How the public pension of a self-employed worker is calculated in 2026, why the contribution base matters more than what you earn, and how a self-employed pension plan (PPES) lowers your income tax by up to 5.750 € a year.",
  intro:
    "Since 2013 an autónomo retires under the same rules as an employee: same age, same formula, same years needed. What differs is the base. An employee's base follows the salary; yours is the one you choose inside your bracket, and most autónomos choose the lowest.",
  sections: [
    {
      heading: "When you can retire",
      paragraphs: [
        "In 2026 the ordinary age is 66 years and 10 months, or 65 if you have contributed at least 38 years and 3 months. From 2027 it becomes 67, or 65 with 38 years and 6 months.",
        "You need at least 15 years of contributions, two of them in the last 15 years, to receive a contributory pension at all.",
      ],
    },
    {
      heading: "How the amount is calculated",
      paragraphs: [
        "First the base reguladora: the sum of your monthly contribution bases of the last 25 years (300 months) divided by 350. The pension is paid 14 times a year, which is why the divisor is 350 and not 300.",
        "Since 2026 the Seguridad Social also tries a second formula, the best 302 of the last 304 months, and keeps whichever gives you more.",
        "Then the percentage: 15 years give 50% of the base reguladora. Each of the next 49 months adds 0,21%, and each month after that 0,19%. In 2026 you reach 100% with 36 years and 6 months.",
        "The result is capped: in 2026 no new public pension can exceed 3.359,60 € a month.",
      ],
    },
    {
      heading: "Why your base matters more than your income",
      paragraphs: [
        "Since 2023 your bracket follows your real net income, but inside the bracket you choose the base. The pension only sees the base. Two autónomos who earn the same can retire with very different pensions if one always chose the minimum.",
        "A higher base costs 31,5% of the difference every month, the total RETA rate in 2026. It raises the base reguladora for life, but only for the years you keep it, and only the last 25 years count in the main formula.",
      ],
    },
    {
      heading: "The pension plan for the self-employed (PPES)",
      paragraphs: [
        "Any taxpayer can deduct up to 1.500 € a year paid into a pension plan. Autónomos can add 4.250 € through a simplified employment plan for the self-employed (plan de pensiones de empleo simplificado, PPES), for a total of 5.750 € a year.",
        "The deduction can never exceed 30% of your net income from work and activities. What you pay above the limit can be deducted in the next five years.",
        "The deduction lowers your income tax base now. The money stays invested in your name and is taxed as work income when you take it out, usually at retirement.",
      ],
    },
    {
      heading: "Raise the base or pay into a plan?",
      paragraphs: [
        "They do different things. A higher base buys a public pension for life, revalued every year, with no market risk. A PPES builds savings that are yours, lowers your tax today, but depends on markets and is taxed when you withdraw it.",
        "Many autónomos combine both. The right mix depends on your age, your years contributed and your income: check it with an adviser before deciding.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO places you in your RETA bracket from your bank movements, projects your public pension with the 2026 rules, shows what a higher base costs and adds, and how much income tax a PPES contribution saves with your own figures. NEVIO sells no financial product and gives no investment advice.",
      ],
    },
  ],
  limits: [
    "The projection applies the 2026 rules to a retirement that may be decades away, in today's euros, with the same base until retirement.",
    "The minimum-pension top-up, the gender-gap supplement, early and delayed retirement are not covered here.",
    "The Basque Country and Navarre have their own income tax rules for pension plans.",
  ],
  sources: [
    {
      title: "Pensión de jubilación: información general",
      publisher: "Seguridad Social",
      url: "https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/44539/45370",
      consultedOn: "2026-12-05",
    },
    {
      title: "Texto refundido de la Ley General de la Seguridad Social",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724",
      consultedOn: "2026-12-05",
    },
    {
      title: "Real Decreto 241/2026: cuantía máxima de las pensiones de 2026",
      publisher: "BOE",
      url: "https://www.boe.es/eli/es/rd/2026/03/25/241",
      consultedOn: "2026-12-05",
    },
    {
      title: "Manual práctico de Renta 2025: reducciones por aportaciones a sistemas de previsión social",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c13-determinacion-renta-contribuyente-sujeta-gravamen/reducciones-base-imponible-general/cuadro-resumen-reducciones-base-imponible-general.html",
      consultedOn: "2026-12-05",
    },
  ],
  tool: { href: "/demo/en/jubilacion", label: "Try the retirement planner" },
};
