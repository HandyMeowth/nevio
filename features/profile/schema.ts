import { z } from "zod";
import type { TaxRegime, VatRegime } from "@/features/profile/account";
import {
  countryCodes,
  currencyCodes,
  jurisdictionCodes,
  languageCodes,
  timezoneIds,
  type CountryCode,
  type CurrencyCode,
  type LanguageCode,
  type RegistrationStatus,
  type TimezoneId,
} from "@/features/profile/options";
import { isIsoDate, isMoneyAmount } from "@/features/profile/values";

export type FieldErrors = Record<string, string>;

export function issueMap(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function enumSchema<const T extends readonly [string, ...string[]]>(values: T, message: string) {
  return z
    .string()
    .trim()
    .refine((value): value is T[number] => (values as readonly string[]).includes(value), { message });
}

const countrySchema = enumSchema(countryCodes, "Select a country.");
const jurisdictionSchema = enumSchema(jurisdictionCodes, "Select a tax jurisdiction.");
const currencySchema = enumSchema(currencyCodes, "Select a currency.");
const languageSchema = enumSchema(languageCodes, "Select a language.");
const timezoneSchema = enumSchema(timezoneIds, "Select a time zone.");

const optionalDateSchema = z
  .string()
  .trim()
  .nullable()
  .refine((value) => value === null || value.length === 0 || isIsoDate(value), {
    message: "Enter a real date as YYYY-MM-DD.",
  })
  .transform((value) => (value && value.length > 0 ? value : null));

const optionalMoneySchema = z
  .string()
  .trim()
  .nullable()
  .refine((value) => value === null || value.length === 0 || isMoneyAmount(value), {
    message: "Enter an amount with up to 2 decimal places, or leave it empty.",
  })
  .transform((value) => (value && value.length > 0 ? value : null));

export const profileFieldsSchema = z.object({
  displayName: z.string().trim().min(1, "Enter the name you want NEVIO to use.").max(80, "Use 80 characters or fewer."),
  preferredLanguage: languageSchema,
  countryOfResidence: countrySchema,
  taxJurisdiction: jurisdictionSchema,
  currency: currencySchema,
  timezone: timezoneSchema,
});

export const employmentInputSchema = z.object({
  employerName: z.string().trim().max(120, "Use 120 characters or fewer."),
  startDate: optionalDateSchema,
  grossAnnualIncome: optionalMoneySchema,
  currency: currencySchema,
});

export const businessInputSchema = z.object({
  businessName: z.string().trim().max(120, "Use 120 characters or fewer."),
  activityDescription: z
    .string()
    .trim()
    .min(1, "Describe the self-employed activity.")
    .max(500, "Use 500 characters or fewer."),
  registrationStatus: z.enum(["not_registered", "registered", "ended", "unknown"], {
    message: "Select a registration status.",
  }),
  registrationStartDate: optionalDateSchema,
  vatRegistered: z.enum(["yes", "no", "unknown"], {
    message: "Select whether this activity is VAT registered.",
  }),
  taxRegime: z.enum(["direct", "modules", "unknown"], {
    message: "Select how your income tax is worked out.",
  }),
  vatRegime: z.enum(["general", "recargo_equivalencia", "simplificado", "agricultura", "other", "unknown"], {
    message: "Select which VAT regime you are in.",
  }),
  currency: currencySchema,
});

export const situationSchema = z
  .object({
    salaried: z.boolean(),
    selfEmployed: z.boolean(),
    configureLater: z.boolean(),
    employment: employmentInputSchema.nullable(),
    business: businessInputSchema.nullable(),
  })
  .superRefine((value, context) => {
    if (!value.salaried && !value.selfEmployed && !value.configureLater) {
      context.addIssue({
        code: "custom",
        path: ["configureLater"],
        message: "Select salaried work, self-employment, or confirm that you will configure this later.",
      });
    }
    if (value.salaried && !value.employment) {
      context.addIssue({
        code: "custom",
        path: ["employment"],
        message: "Add the employment details, or turn off salaried work.",
      });
    }
    if (!value.salaried && value.employment) {
      context.addIssue({
        code: "custom",
        path: ["employment"],
        message: "Employment details require salaried work.",
      });
    }
    if (value.selfEmployed && !value.business) {
      context.addIssue({
        code: "custom",
        path: ["business"],
        message: "Add the self-employment details, or turn off self-employment.",
      });
    }
    if (!value.selfEmployed && value.business) {
      context.addIssue({
        code: "custom",
        path: ["business"],
        message: "Self-employment details require self-employed work.",
      });
    }
  });

export const onboardingSchema = profileFieldsSchema
  .and(situationSchema)
  .and(
    z.object({
      acknowledged: z.literal(true, { message: "Confirm that you understand this limit before continuing." }),
      confirmed: z.literal(true, { message: "Confirm the summary before saving." }),
    }),
  );

export type ProfileFields = z.infer<typeof profileFieldsSchema>;
export type SituationInput = z.infer<typeof situationSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;

export type ProfileWrite = {
  id: string;
  displayName: string;
  preferredLanguage: LanguageCode;
  countryOfResidence: CountryCode;
  taxJurisdiction: CountryCode;
  currency: CurrencyCode;
  timezone: TimezoneId;
};

export type EmploymentWrite = {
  userId: string;
  employerName: string | null;
  startDate: string | null;
  grossAnnualIncome: string | null;
  currency: CurrencyCode;
};

export type BusinessWrite = {
  userId: string;
  jurisdictionCode: CountryCode;
  businessName: string | null;
  activityDescription: string;
  registrationStatus: RegistrationStatus;
  registrationStartDate: string | null;
  vatRegistered: boolean | null;
  taxRegime: TaxRegime;
  vatRegime: VatRegime;
  currency: CurrencyCode;
};

export type OnboardingWritePlan = {
  profile: ProfileWrite;
  employment: EmploymentWrite | null;
  business: BusinessWrite | null;
};

function nullableText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function vatValue(choice: "yes" | "no" | "unknown"): boolean | null {
  if (choice === "yes") {
    return true;
  }
  if (choice === "no") {
    return false;
  }
  return null;
}

export function planProfileWrite(userId: string, input: ProfileFields): ProfileWrite {
  return {
    id: userId,
    displayName: input.displayName,
    preferredLanguage: input.preferredLanguage,
    countryOfResidence: input.countryOfResidence,
    taxJurisdiction: input.taxJurisdiction,
    currency: input.currency,
    timezone: input.timezone,
  };
}

export function planSituationWrite(userId: string, jurisdictionCode: CountryCode, input: SituationInput) {
  return {
    employment: input.employment
      ? {
          userId,
          employerName: nullableText(input.employment.employerName),
          startDate: input.employment.startDate,
          grossAnnualIncome: input.employment.grossAnnualIncome,
          currency: input.employment.currency,
        }
      : null,
    business: input.business
      ? {
          userId,
          jurisdictionCode,
          businessName: nullableText(input.business.businessName),
          activityDescription: input.business.activityDescription,
          registrationStatus: input.business.registrationStatus,
          registrationStartDate: input.business.registrationStartDate,
          vatRegistered: vatValue(input.business.vatRegistered),
          taxRegime: input.business.taxRegime,
          vatRegime: input.business.vatRegime,
          currency: input.business.currency,
        }
      : null,
  };
}

export function planOnboardingWrite(userId: string, input: OnboardingInput): OnboardingWritePlan {
  const situation = planSituationWrite(userId, input.taxJurisdiction, input);
  return {
    profile: planProfileWrite(userId, input),
    employment: situation.employment,
    business: situation.business,
  };
}
