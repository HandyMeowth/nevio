export const categoryKinds = ["income", "expense", "transfer", "tax_social", "refund", "financing", "uncategorized"] as const;

export type CategoryKind = (typeof categoryKinds)[number];

export type CategoryDefinition = {
  id: string;
  label: string;
  kind: CategoryKind;
};

// Bank labels for a movement. They are not a tax classification.
export const categories = [
  { id: "salary", label: "Salary", kind: "income" },
  { id: "client_receipt", label: "Client receipt", kind: "income" },
  { id: "other_income", label: "Other income", kind: "income" },
  { id: "rent", label: "Rent", kind: "expense" },
  { id: "energy", label: "Energy", kind: "expense" },
  { id: "telecom_software", label: "Telecom and software", kind: "expense" },
  { id: "transport", label: "Transport", kind: "expense" },
  { id: "meals", label: "Meals", kind: "expense" },
  { id: "groceries", label: "Groceries", kind: "expense" },
  { id: "insurance", label: "Insurance", kind: "expense" },
  { id: "bank_fees", label: "Bank fees", kind: "expense" },
  { id: "healthcare", label: "Healthcare", kind: "expense" },
  { id: "professional_services", label: "Professional services", kind: "expense" },
  { id: "other_expense", label: "Other expense", kind: "expense" },
  { id: "own_account_transfer", label: "Transfer between own accounts", kind: "transfer" },
  { id: "tax_payment", label: "Tax payment", kind: "tax_social" },
  { id: "social_contribution", label: "Social contribution payment", kind: "tax_social" },
  { id: "refund", label: "Refund", kind: "refund" },
  { id: "loan", label: "Loan", kind: "financing" },
  { id: "uncategorized", label: "Uncategorized", kind: "uncategorized" },
] as const satisfies readonly CategoryDefinition[];

export type CategoryId = (typeof categories)[number]["id"];

export type AssignableCategoryId = Exclude<CategoryId, "uncategorized">;

const kindLabels: Record<Exclude<CategoryKind, "uncategorized">, string> = {
  income: "Income",
  expense: "Expense",
  transfer: "Transfer",
  tax_social: "Tax or social payment",
  refund: "Refund",
  financing: "Financing",
};

const byId = new Map<string, (typeof categories)[number]>(categories.map((category) => [category.id, category]));

export function isCategoryId(value: string): value is CategoryId {
  return byId.has(value);
}

export function isAssignableCategory(value: string): value is AssignableCategoryId {
  return isCategoryId(value) && value !== "uncategorized";
}

/** The kind of a bank label, or null for an unknown label. */
export function categoryKind(id: string): CategoryKind | null {
  return byId.get(id)?.kind ?? null;
}

export function categoryLabel(id: string): string {
  return byId.get(id)?.label ?? "Category";
}

export function categoryGroups(): { kind: Exclude<CategoryKind, "uncategorized">; label: string; categories: CategoryDefinition[] }[] {
  return (Object.keys(kindLabels) as Exclude<CategoryKind, "uncategorized">[]).map((kind) => ({
    kind,
    label: kindLabels[kind],
    categories: categories.filter((category) => category.kind === kind),
  }));
}
