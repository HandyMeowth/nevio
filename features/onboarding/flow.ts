import type { OnboardingInput } from "@/features/profile/schema";

export const onboardingSteps = ["welcome", "place", "situation", "employment", "business", "review"] as const;

export type OnboardingStep = (typeof onboardingSteps)[number];

export type OnboardingDraft = {
  displayName: string;
  preferredLanguage: string;
  acknowledged: boolean;
  countryOfResidence: string;
  taxJurisdiction: string;
  currency: string;
  timezone: string;
  salaried: boolean;
  selfEmployed: boolean;
  configureLater: boolean;
  employerName: string;
  employmentStartDate: string;
  grossAnnualIncome: string;
  employmentCurrency: string;
  businessName: string;
  activityDescription: string;
  registrationStatus: string;
  registrationStartDate: string;
  vatRegistered: string;
  taxRegime: string;
  vatRegime: string;
  businessCurrency: string;
  confirmed: boolean;
};

export function resumeDraft(saved: unknown, displayName = "", language = ""): OnboardingDraft {
  const draft = emptyDraft(displayName);
  // The browser's language, when NEVIO is written in it.
  if (language === "es" || language === "en") {
    draft.preferredLanguage = language;
  }
  if (!saved || typeof saved !== "object") {
    return draft;
  }
  const record = saved as Record<string, unknown>;
  for (const key of Object.keys(draft) as (keyof OnboardingDraft)[]) {
    const value = record[key];
    if (typeof value === typeof draft[key]) {
      draft[key] = value as never;
    }
  }
  if (!draft.displayName && displayName) {
    draft.displayName = displayName;
  }
  return draft;
}

export function emptyDraft(displayName = ""): OnboardingDraft {
  return {
    displayName,
    preferredLanguage: "",
    acknowledged: false,
    // NEVIO is for autónomos in Spain: the usual answers are filled in, and every one can be changed.
    countryOfResidence: "ES",
    taxJurisdiction: "ES",
    currency: "EUR",
    timezone: "Europe/Madrid",
    salaried: false,
    selfEmployed: true,
    configureLater: false,
    employerName: "",
    employmentStartDate: "",
    grossAnnualIncome: "",
    employmentCurrency: "EUR",
    businessName: "",
    activityDescription: "",
    registrationStatus: "",
    registrationStartDate: "",
    vatRegistered: "",
    taxRegime: "",
    vatRegime: "",
    businessCurrency: "EUR",
    confirmed: false,
  };
}

export function stepsFor(draft: Pick<OnboardingDraft, "salaried" | "selfEmployed">): OnboardingStep[] {
  return onboardingSteps.filter((step) => {
    if (step === "employment") {
      return draft.salaried;
    }
    if (step === "business") {
      return draft.selfEmployed;
    }
    return true;
  });
}

export function draftToPayload(draft: OnboardingDraft): OnboardingInput {
  return {
    displayName: draft.displayName,
    preferredLanguage: draft.preferredLanguage as OnboardingInput["preferredLanguage"],
    acknowledged: draft.acknowledged as true,
    confirmed: draft.confirmed as true,
    countryOfResidence: draft.countryOfResidence as OnboardingInput["countryOfResidence"],
    taxJurisdiction: draft.taxJurisdiction as OnboardingInput["taxJurisdiction"],
    currency: draft.currency as OnboardingInput["currency"],
    timezone: draft.timezone as OnboardingInput["timezone"],
    salaried: draft.salaried,
    selfEmployed: draft.selfEmployed,
    configureLater: draft.configureLater,
    employment: draft.salaried
      ? {
          employerName: draft.employerName,
          startDate: draft.employmentStartDate,
          grossAnnualIncome: draft.grossAnnualIncome,
          currency: draft.employmentCurrency as OnboardingInput["currency"],
        }
      : null,
    business: draft.selfEmployed
      ? {
          businessName: draft.businessName,
          activityDescription: draft.activityDescription,
          registrationStatus: draft.registrationStatus as NonNullable<OnboardingInput["business"]>["registrationStatus"],
          registrationStartDate: draft.registrationStartDate,
          vatRegistered: draft.vatRegistered as NonNullable<OnboardingInput["business"]>["vatRegistered"],
          taxRegime: draft.taxRegime as NonNullable<OnboardingInput["business"]>["taxRegime"],
          vatRegime: draft.vatRegime as NonNullable<OnboardingInput["business"]>["vatRegime"],
          currency: draft.businessCurrency as OnboardingInput["currency"],
        }
      : null,
  };
}

const stepFields: Record<OnboardingStep, readonly string[]> = {
  welcome: ["displayName", "preferredLanguage", "acknowledged"],
  place: ["countryOfResidence", "taxJurisdiction", "currency", "timezone"],
  situation: ["configureLater", "salaried", "selfEmployed"],
  employment: ["employment", "employment.currency", "employment.startDate", "employment.grossAnnualIncome", "employment.employerName"],
  business: [
    "business",
    "business.activityDescription",
    "business.registrationStatus",
    "business.vatRegistered",
    "business.taxRegime",
    "business.vatRegime",
    "business.currency",
    "business.registrationStartDate",
    "business.businessName",
  ],
  review: ["confirmed"],
};

export function errorsForStep(step: OnboardingStep, draft: OnboardingDraft, fieldErrors: Record<string, string>) {
  const keys = stepFields[step];
  return Object.fromEntries(Object.entries(fieldErrors).filter(([key]) => keys.some((field) => key === field || key.startsWith(`${field}.`))));
}
