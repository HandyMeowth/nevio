export type ModuleStatus = "shell" | "planned";

export type ProductModule = {
  id: string;
  label: string;
  description: string;
  status: ModuleStatus;
  href?: "/overview" | "/settings" | "/transactions";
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
    description: "Income and expense activity is not available yet.",
    status: "planned",
  },
  {
    id: "transactions",
    label: "Transactions",
    description: "Import bank CSV files, correct categories, and review cash-flow totals on Overview. Account deletion is not available yet.",
    status: "shell",
    href: "/transactions",
  },
  {
    id: "documents",
    label: "Documents",
    description: "Upload and extraction are not available yet.",
    status: "planned",
  },
  {
    id: "taxes",
    label: "Taxes",
    description: "No Spain tax rule is active. Nothing on this screen is a tax calculation.",
    status: "planned",
  },
  {
    id: "social-security",
    label: "Social Security",
    description: "RETA and contribution tracking are not available yet.",
    status: "planned",
  },
  {
    id: "calendar",
    label: "Calendar",
    description: "Obligation dates are not available yet.",
    status: "planned",
  },
  {
    id: "copilot",
    label: "NEVIO AI",
    description: "The copilot is not connected. It cannot answer from your records.",
    status: "planned",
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
