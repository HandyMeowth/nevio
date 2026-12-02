export type OverviewMetric = {
  id: string;
  label: string;
  amount: null;
  kind: "actual" | "estimate";
  state: "empty";
  detail: string;
  href?: "/taxes" | "/social-security";
};

export const overviewPeriod = {
  label: "Not selected",
  hasActivity: false,
} as const;

export const overviewMetrics: readonly OverviewMetric[] = [
  {
    id: "income",
    label: "Income",
    amount: null,
    kind: "actual",
    state: "empty",
    detail: "No confirmed income.",
  },
  {
    id: "expenses",
    label: "Expenses",
    amount: null,
    kind: "actual",
    state: "empty",
    detail: "No confirmed expenses.",
  },
  {
    id: "cash-flow",
    label: "Net cash flow",
    amount: null,
    kind: "actual",
    state: "empty",
    detail: "No cash-flow summary.",
  },
  {
    id: "tax-reserve",
    label: "Estimated tax reserve",
    amount: null,
    kind: "estimate",
    state: "empty",
    detail: "Open the Modelo 130 estimate on the Taxes page. No amount is shown here.",
    href: "/taxes",
  },
  {
    id: "social",
    label: "Social contributions",
    amount: null,
    kind: "estimate",
    state: "empty",
    detail: "Open the RETA estimate on the Social Security page. No amount is shown here.",
    href: "/social-security",
  },
];
