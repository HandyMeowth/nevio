export const ruleStatuses = ["draft", "reviewed", "active", "superseded"] as const;

export type RuleStatus = (typeof ruleStatuses)[number];

export type RuleSource = {
  title: string;
  publisher: string;
  url: string;
  consultedOn: string;
};

export type PendingLegalBasis = {
  reason: string;
  recheckOn: string;
};

export type TaxRule<TValue> = {
  id: string;
  jurisdiction: "ES";
  subject: string;
  version: string;
  validFrom: string;
  validTo: string | null;
  value: TValue;
  sources: readonly RuleSource[];
  assumptions: readonly string[];
  status: RuleStatus;
  pendingLegalBasis?: PendingLegalBasis;
};
