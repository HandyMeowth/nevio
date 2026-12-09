export type ModuleStatus = "shell" | "planned";

export type ProductModule = {
  id: string;
  label: string;
  description: string;
  status: ModuleStatus;
  href?: "/overview" | "/activity" | "/copilot" | "/documents" | "/invoices" | "/settings" | "/transactions" | "/calendar" | "/taxes" | "/social-security" | "/retirement" | "/savings";
};

export const productModules = [
  {
    id: "overview",
    label: "Overview",
    description: "Empty financial position. No amounts are calculated.",
    status: "shell",
    href: "/overview",
  },
  {
    id: "activity",
    label: "Activity",
    description: "Income and expenses month by month, from your bank movements. Bank labels, not tax figures.",
    status: "shell",
    href: "/activity",
  },
  {
    id: "transactions",
    label: "Transactions",
    description: "Import bank CSV files, correct categories, and review cash-flow totals on Overview.",
    status: "shell",
    href: "/transactions",
  },
  {
    id: "documents",
    label: "Documents",
    description: "Store invoices and receipts and attach them to transactions. NEVIO reads one only when you ask.",
    status: "shell",
    href: "/documents",
  },
  {
    id: "invoices",
    label: "Invoices",
    description: "Create and number the invoices you send to your clients. Not a Veri*Factu system: nothing is sent to the tax agency.",
    status: "shell",
    href: "/invoices",
  },
  {
    id: "taxes",
    label: "Taxes",
    description: "Modelo 130 estimate for the fourth quarter of 2026, from figures you enter. No rule is active. Nothing is filed.",
    status: "shell",
    href: "/taxes",
  },
  {
    id: "social-security",
    label: "Social Security",
    description: "RETA contribution range for 2026, from a net income you enter. This is an estimate. No rule is active. Nothing is filed.",
    status: "shell",
    href: "/social-security",
  },
  {
    id: "retirement",
    label: "Retirement",
    description: "A projection of the public pension with the 2026 rules, and what a pension plan saves in income tax. Estimates in today's euros. Nothing is filed.",
    status: "shell",
    href: "/retirement",
  },
  {
    id: "savings",
    label: "Savings",
    description: "The savings the law allows that NEVIO sees in your year's figures, each with its official rule. Estimates, not advice. Nothing is filed.",
    status: "shell",
    href: "/savings",
  },
  {
    id: "calendar",
    label: "Calendar",
    description: "Reviewed Spain filing dates for Modelo 130 and Modelo 303. No tax amount is calculated.",
    status: "shell",
    href: "/calendar",
  },
  {
    id: "copilot",
    label: "NEVIO AI",
    description: "Explains the figures NEVIO calculated, after you agree. It calculates no tax amount and files nothing.",
    status: "shell",
    href: "/copilot",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Profile, professional details, and configuration. Tax rules are not edited here.",
    status: "shell",
    href: "/settings",
  },
] as const satisfies readonly ProductModule[];

export type ProductModuleId = (typeof productModules)[number]["id"];

export function getModule(id: ProductModuleId): ProductModule {
  const productModule = productModules.find((item) => item.id === id);
  if (!productModule) {
    throw new Error(`Unknown product module: ${id}`);
  }
  return productModule;
}
