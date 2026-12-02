import type { YearActivity } from "@/features/activity/monthly";
import { minorToDecimal } from "@/features/finance/money";
import type { AccountSnapshot } from "@/features/profile/account";
import type { FilingDeadline } from "@/features/taxes/calendar";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import type { Modelo303Estimate } from "@/features/taxes/modelo303";
import type { SetAsideEstimate } from "@/features/taxes/set-aside";

/**
 * What NEVIO AI is allowed to see. Totals and estimates only.
 * Never a bank description, an account name, a person's name, an email or an identifier.
 * Amounts are decimal text in EUR, already calculated by NEVIO.
 */
export type CopilotContext = {
  today: string;
  currency: "EUR";
  situation: {
    taxJurisdiction: string;
    salaried: boolean;
    selfEmployed: boolean;
    vatRegistered: "yes" | "no" | "unknown" | "not applicable";
  };
  bankYear: null | {
    year: number;
    note: string;
    income: string;
    expenses: string;
    taxAndSocialPayments: string;
    other: string;
    net: string;
    businessReceipts: string;
    businessPayments: string;
    movements: number;
  };
  toSetAside: null | {
    note: string;
    total: string;
    vatOfCurrentQuarter: string;
    incomeTaxOnAccount: string;
    quarter: number;
    movementsWithoutVatDetails: number;
  };
  modelo303CurrentQuarter: null | {
    note: string;
    quarter: number;
    vatCharged: string;
    vatDeductible: string;
    result: string;
    outcome: string;
    movementsLeftOut: number;
  };
  modelo130Figures: null | {
    note: string;
    incomeWithoutVat: string;
    expensesWithoutVat: string;
    withholdings: string;
    movementsUsed: number;
  };
  upcomingDeadlines: { model: string; quarter: number; fiscalYear: number; dueOn: string }[];
};

function money(minor: number): string {
  return minorToDecimal(minor);
}

export function buildCopilotContext(input: {
  today: string;
  snapshot: AccountSnapshot;
  year: number;
  activity: readonly YearActivity[] | null;
  setAside: SetAsideEstimate | null;
  modelo303: Modelo303Estimate | null;
  modelo130: Modelo130Suggestion | null;
  deadlines: readonly FilingDeadline[];
}): CopilotContext {
  const business = input.snapshot.business;
  const eur = input.activity?.find((item) => item.currency === "EUR") ?? null;
  return {
    today: input.today,
    currency: "EUR",
    situation: {
      taxJurisdiction: input.snapshot.profile.taxJurisdiction,
      salaried: Boolean(input.snapshot.employment),
      selfEmployed: Boolean(business),
      vatRegistered: business ? (business.vatRegistered === true ? "yes" : business.vatRegistered === false ? "no" : "unknown") : "not applicable",
    },
    bankYear: eur
      ? {
          year: input.year,
          note: "Bank movements by bank label and bank date. Not tax figures. Transfers between the user's own accounts are left out.",
          income: money(eur.total.incomeMinor),
          expenses: money(eur.total.expensesMinor),
          taxAndSocialPayments: money(eur.total.taxSocialMinor),
          other: money(eur.total.otherMinor),
          net: money(eur.total.netMinor),
          businessReceipts: money(eur.total.businessInMinor),
          businessPayments: money(eur.total.businessOutMinor),
          movements: eur.total.movements,
        }
      : null,
    toSetAside: input.setAside
      ? {
          note: "Rough estimate. It does not subtract payments already made for earlier quarters, VAT credits or reductions, and leaves out the monthly social contribution.",
          total: money(input.setAside.totalMinor),
          vatOfCurrentQuarter: money(input.setAside.vatMinor),
          incomeTaxOnAccount: money(input.setAside.incomeTaxMinor),
          quarter: input.setAside.period.quarter,
          movementsWithoutVatDetails: input.setAside.missingDetails,
        }
      : null,
    modelo303CurrentQuarter: input.modelo303
      ? {
          note: "Estimate from business movements with the VAT details the user stated. All VAT paid is treated as deductible. Bank dates, not invoice dates.",
          quarter: input.modelo303.period.quarter,
          vatCharged: money(input.modelo303.boxes["27"]),
          vatDeductible: money(input.modelo303.boxes["45"]),
          result: money(input.modelo303.boxes["71"]),
          outcome: input.modelo303.meaning,
          movementsLeftOut: input.modelo303.counts.missingDetails + input.modelo303.counts.otherCurrency,
        }
      : null,
    modelo130Figures: input.modelo130 && input.modelo130.counts.used > 0
      ? {
          note: "Figures NEVIO proposes for the Modelo 130 form, without VAT. The Modelo 130 result itself is calculated on the Taxes page from what the user enters, and is not in this context.",
          incomeWithoutVat: money(input.modelo130.incomeMinor),
          expensesWithoutVat: money(input.modelo130.expensesMinor),
          withholdings: money(input.modelo130.withholdingsMinor),
          movementsUsed: input.modelo130.counts.used,
        }
      : null,
    upcomingDeadlines: input.deadlines.slice(0, 4).map((deadline) => ({
      model: `Modelo ${deadline.model}`,
      quarter: deadline.period.quarter,
      fiscalYear: deadline.period.fiscalYear,
      dueOn: deadline.dueOn,
    })),
  };
}
