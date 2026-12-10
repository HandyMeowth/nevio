import type { RegistrationStatus } from "@/features/profile/options";

export type AccountProfile = {
  id: string;
  displayName: string;
  preferredLanguage: "en" | "es" | "fr";
  countryOfResidence: string;
  taxJurisdiction: string;
  currency: string;
  timezone: string;
  onboardingCompletedAt: string | null;
  deletionRequestedAt: string | null;
};

export type AccountEmployment = {
  id: string;
  userId: string;
  employerName: string | null;
  startDate: string | null;
  grossAnnualIncome: string | null;
  currency: string;
  isCurrent: boolean;
};

export type TaxRegime = "direct" | "modules" | "unknown";

export type VatRegime = "general" | "recargo_equivalencia" | "simplificado" | "agricultura" | "other" | "unknown";

export type AccountBusiness = {
  id: string;
  userId: string;
  jurisdictionCode: string;
  businessName: string | null;
  activityDescription: string;
  registrationStatus: RegistrationStatus;
  registrationStartDate: string | null;
  vatRegistered: boolean | null;
  /** Null means the owner was never asked. */
  taxRegime: TaxRegime | null;
  /** Null means the owner was never asked. */
  vatRegime: VatRegime | null;
  currency: string;
  isCurrent: boolean;
};

export type AccountSnapshot = {
  profile: AccountProfile;
  employment: AccountEmployment | null;
  business: AccountBusiness | null;
};

export function situationLabel(input: { salaried: boolean; selfEmployed: boolean }): string {
  if (input.salaried && input.selfEmployed) {
    return "Salaried employee and self-employed";
  }
  if (input.salaried) {
    return "Salaried employee";
  }
  if (input.selfEmployed) {
    return "Self-employed";
  }
  return "Professional situation not configured yet";
}

export function jurisdictionNote(code: string): string {
  if (code === "ES") {
    return "Spain is recorded as your tax jurisdiction. The tax and social-security figures are estimates for 2026, not official assessments.";
  }
  return "There are no tax rules for this jurisdiction. Spain is the first jurisdiction covered.";
}

export type ChecklistItem = {
  id: string;
  title: string;
  detail: string;
  state: "done" | "open" | "later";
  href?: "/settings/profile" | "/settings/professional" | "/transactions" | "/taxes" | "/copilot" | "/documents";
  linkLabel?: string;
};

export function dashboardChecklist(input: { salaried: boolean; selfEmployed: boolean }): ChecklistItem[] {
  const situationReady = input.salaried || input.selfEmployed;
  return [
    {
      id: "profile",
      title: "Profile saved",
      detail: "Your name, country, and tax jurisdiction are stored on your account.",
      state: "done",
      href: "/settings/profile",
    },
    {
      id: "professional",
      title: "Professional situation",
      detail: situationReady
        ? "Employment and self-employment details can be edited in settings."
        : "Tell NEVIO whether you are salaried, self-employed, or both.",
      state: situationReady ? "done" : "open",
      href: "/settings/professional",
    },
    {
      id: "transactions",
      title: "Transactions",
      detail: "Import a bank CSV and correct categories. Cash-flow totals are on Overview.",
      state: "open",
      href: "/transactions",
      linkLabel: "Open transactions",
    },
    {
      id: "documents",
      title: "Documents",
      detail: "Store invoices and receipts and attach them to your movements. NEVIO reads them only when you ask.",
      state: "open",
      href: "/documents",
      linkLabel: "Open documents",
    },
    {
      id: "taxes",
      title: "Tax estimates",
      detail: "Modelo 130 and Modelo 303 estimates are on Taxes. Spain filing dates are listed on Calendar.",
      state: "open",
      href: "/taxes",
      linkLabel: "Open taxes",
    },
    {
      id: "copilot",
      title: "NEVIO AI",
      detail: "Ask about the figures NEVIO calculated. It explains them and calculates no tax.",
      state: "open",
      href: "/copilot",
      linkLabel: "Open NEVIO AI",
    },
  ];
}
