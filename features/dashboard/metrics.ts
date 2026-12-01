export type OverviewMetric = {
  id: string;
  label: string;
  amount: null;
  kind: "actual" | "estimate";
  state: "empty";
  detail: string;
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
    detail: "No estimate. Tax rules are not active.",
  },
  {
    id: "social",
    label: "Social contributions",
    amount: null,
    kind: "estimate",
    state: "empty",
    detail: "No estimate. Contribution rules are not active.",
  },
];
