import type { Article } from "@/features/guides/articles/types";

export const reducedContributionNewAutonomos: Article = {
  slug: "reduced-contribution-new-autonomos",
  category: "start",
  language: "en",
  checkedOn: "2026-12-07",
  title: "The 80 EUR reduced contribution for new autónomos (tarifa plana)",
  description:
    "New autónomos in Spain can pay a reduced Social Security contribution of 80 EUR a month for 12 months, and up to 24 months if their income stays low. Who qualifies and how to ask for it.",
  intro:
    "The first year as an autónomo is when every euro counts. Spain lets most people who register for the first time, or after a break, pay a flat 80 EUR a month to the Social Security instead of the contribution of their bracket.",
  sections: [
    {
      heading: "What you pay",
      paragraphs: [
        "80 EUR a month for the first 12 months of registration, whatever your income. After that, it can continue for 12 more months if your yearly net income stays below the minimum wage (SMI) and you ask for it.",
        "Without it, the lowest contribution of the general table is about 300 EUR a month in 2026, so the saving in the first year is easily over 2,500 EUR.",
      ],
    },
    {
      heading: "Who qualifies",
      paragraphs: [
        "People who register as autónomos for the first time, or who were not registered in the two years before (three years if they already had the reduction before).",
        "You ask for it when you register with the Social Security, in the same application. It is not applied by itself.",
      ],
    },
    {
      heading: "What happens afterwards",
      paragraphs: [
        "When the reduced period ends, you pay the contribution of the bracket that matches your net income. The yearly adjustment still applies to the months after the reduction.",
      ],
    },
    {
      heading: "How NEVIO helps",
      paragraphs: [
        "If you registered recently, NEVIO shows when your reduced period ends, compares it with what you actually pay, and lists it on its Savings screen when your payments look like the full contribution.",
      ],
    },
  ],
  limits: [
    "The longer periods for people with a disability and for victims of gender violence or terrorism are not covered.",
    "Some regions pay part of the 80 EUR back to new autónomos. Those regional aids are not covered.",
  ],
  sources: [
    {
      title: "Reducciones y bonificaciones a la cotización: cuota reducida del artículo 38 ter.1 de la LETA (documento 142496)",
      publisher: "Seguridad Social",
      url: "https://www.seg-social.es/descarga/es/142496",
      consultedOn: "2026-12-02",
    },
  ],
  tool: { href: "/calculadoras/cuota-autonomos", label: "Estimate my contribution" },
};
