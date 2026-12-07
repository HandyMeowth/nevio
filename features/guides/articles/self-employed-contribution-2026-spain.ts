import type { Article } from "@/features/guides/articles/types";

export const selfEmployedContribution2026Spain: Article = {
  slug: "self-employed-contribution-2026-spain",
  category: "start",
  language: "en",
  checkedOn: "2026-12-07",
  title: "The autónomo contribution in 2026: the 15 brackets and what you pay",
  description:
    "How much an autónomo pays to the Social Security in Spain in 2026: the income-based brackets, the minimum and maximum bases, the 31.5% rate and the yearly adjustment.",
  intro:
    "Since 2023, what an autónomo pays each month to the Social Security (the cuota de autónomos, in the RETA scheme) depends on their real net income. You choose a bracket from what you expect to earn, pay a monthly contribution, and the Social Security adjusts it once your income for the year is known.",
  sections: [
    {
      heading: "How the bracket is set",
      paragraphs: [
        "The bracket depends on your average monthly net income: what you earn from your activity minus your deductible expenses, plus the contributions you paid, minus a flat 7% for generic expenses (3% for some company directors). The result is divided by 12.",
        "There are 15 brackets: three in a reduced table, for monthly net income below 1,166.70 EUR, and twelve in a general table. Each bracket has a minimum and a maximum contribution base. You can pick any base inside your bracket.",
      ],
    },
    {
      heading: "What it costs in 2026",
      paragraphs: [
        "The 2026 rate is 31.5% of the base you choose: 28.3% for common contingencies, 1.3% for work accidents and illness, 0.9% for cessation of activity, 0.1% for vocational training and 0.9% for the intergenerational equity mechanism.",
        "At the minimum base of each bracket, that is about 205.88 EUR a month in the lowest bracket (net income up to 670 EUR a month), 302.65 EUR between 1,300 and 1,700 EUR, 401.47 EUR between 2,030 and 2,330 EUR, and 607.35 EUR above 6,000 EUR. The highest base of the system, 5,101.20 EUR, costs 1,606.88 EUR a month.",
      ],
    },
    {
      heading: "The yearly adjustment",
      paragraphs: [
        "Once the tax agency passes your real income for the year to the Social Security, it compares it with the bracket you chose. If you paid too little, you pay the difference. If you paid too much, it refunds the excess. You can change your base up to six times a year to stay close to your real income.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "NEVIO places you in a bracket from your own bank movements, shows the minimum and maximum contribution of that bracket, and what a higher base would add to your future pension.",
      ],
    },
  ],
  limits: [
    "The reduced contribution for new autónomos, and the refund for people who also work as employees, have their own articles.",
    "Company directors and members of some cooperatives have other minimum bases. They are not covered.",
  ],
  sources: [
    {
      title: "Orden PJC/297/2026 (2026 contribution rules)",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296",
      consultedOn: "2026-12-02",
    },
    {
      title: "Bases and rates 2026",
      publisher: "Seguridad Social",
      url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/10777/36537",
      consultedOn: "2026-12-02",
    },
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my contribution" },
};
