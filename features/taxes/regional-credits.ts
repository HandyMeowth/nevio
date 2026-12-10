import type { CommunityId } from "@/features/taxes/communities";
import type { RuleSource } from "@/features/taxes/rules/types";

export type CreditText = { es: string; en: string };

export const creditCategories = ["family", "housing", "education", "donations", "investment", "other"] as const;

export type CreditCategory = (typeof creditCategories)[number];

/**
 * How a community credit is worked out, as its official page states it.
 * `fact` names a figure NEVIO already holds; without it the person brings the figure.
 */
export type CreditAmount =
  | { kind: "fixed"; amountMinor: number; per?: "newborn" }
  | {
      kind: "percent";
      percent: number;
      /** What the percentage applies to, to finish the sentence "x % of ...". */
      of: CreditText;
      fact?: "home-rent";
      /** The most the credit can be in a year. */
      maxMinor?: number;
      /** The most of the paid amount that counts. */
      basisMaxMinor?: number;
      /** A cap as a share of the community's own tax (cuota íntegra autonómica). */
      quotaLimitPercent?: number;
    }
  | { kind: "full"; of: CreditText }
  | { kind: "formula"; text: CreditText };

export type RegionalCredit = {
  id: string;
  category: CreditCategory;
  title: CreditText;
  /** Who it is for and what else the page asks, in one or two sentences. */
  who: CreditText;
  amount: CreditAmount;
  /** The age route NEVIO can check by itself. Other routes, when there are any, are in `who`. */
  maxAge?: number;
  /** General base plus savings base less the personal and family allowance, on a single return. */
  netBaseLimitMinor?: number;
  /** The page of the Agencia Tributaria's manual, under the community's folder. */
  page: string;
};

export type RegionalCreditsValue = {
  community: CommunityId;
  /** The return the amounts were published for. */
  manualYear: number;
  /** Folder of the community in the manual. Each credit's page hangs from it. */
  folderUrl: string;
  credits: readonly RegionalCredit[];
};

/** What NEVIO knows about the person that a credit can read. Null is "not known", never zero. */
export type CreditFacts = {
  age: number | null;
  /** Rent paid this year for the home, from the movements filed as personal rent. */
  homeRentMinor: number;
  /** Children born or adopted this year, from the household. */
  newborns: number;
  /** General base plus savings base less the allowance. Null without an estimate. */
  netBaseMinor: number | null;
  /** The community's own tax before credits. Null without an estimate. */
  communityQuotaMinor: number | null;
};

/**
 * - amount: NEVIO has the figures the credit is worked out from. The conditions it cannot see still apply.
 * - check: the person has to look at the conditions or bring a figure. `upToMinor` is the ceiling, when the page gives one.
 * - excluded: a limit NEVIO can see rules it out.
 */
export type CreditFigure =
  | { status: "amount"; amountMinor: number }
  | { status: "check"; upToMinor: number | null }
  | { status: "excluded"; reason: "net-base" };

function percentOf(amountMinor: number, percent: number): number {
  return Math.round((amountMinor * percent) / 100);
}

function ceiling(amount: Extract<CreditAmount, { kind: "percent" }>, facts: CreditFacts): number | null {
  const caps: number[] = [];
  if (amount.maxMinor !== undefined) caps.push(amount.maxMinor);
  if (amount.basisMaxMinor !== undefined) caps.push(percentOf(amount.basisMaxMinor, amount.percent));
  if (amount.quotaLimitPercent !== undefined && facts.communityQuotaMinor !== null) {
    caps.push(percentOf(Math.max(0, facts.communityQuotaMinor), amount.quotaLimitPercent));
  }
  return caps.length > 0 ? Math.min(...caps) : null;
}

/** One credit against what NEVIO knows. It never guesses a figure the person has to bring. */
export function creditFigure(credit: RegionalCredit, facts: CreditFacts): CreditFigure {
  if (credit.netBaseLimitMinor !== undefined && facts.netBaseMinor !== null && facts.netBaseMinor > credit.netBaseLimitMinor) {
    return { status: "excluded", reason: "net-base" };
  }
  const amount = credit.amount;
  if (amount.kind === "fixed") {
    if (amount.per === "newborn" && facts.newborns > 0) {
      return { status: "amount", amountMinor: amount.amountMinor * facts.newborns };
    }
    return { status: "check", upToMinor: amount.amountMinor };
  }
  if (amount.kind === "percent") {
    const top = ceiling(amount, facts);
    if (amount.fact === "home-rent" && facts.homeRentMinor > 0) {
      const worked = percentOf(facts.homeRentMinor, amount.percent);
      const capped = top === null ? worked : Math.min(top, worked);
      // Past the age NEVIO can check, another route may still open the credit: it stays a "check".
      const ageOk = credit.maxAge === undefined || (facts.age !== null && facts.age <= credit.maxAge);
      return ageOk ? { status: "amount", amountMinor: capped } : { status: "check", upToMinor: capped };
    }
    return { status: "check", upToMinor: top };
  }
  return { status: "check", upToMinor: null };
}

export type CreditLine = { credit: RegionalCredit; figure: CreditFigure; source: RuleSource };

const statusOrder = { amount: 0, check: 1, excluded: 2 } as const;

/** Every credit of the community, those with a figure first, the ruled-out ones last. The official order breaks ties. */
export function creditLines(value: RegionalCreditsValue, facts: CreditFacts, consultedOn: string): CreditLine[] {
  return value.credits
    .map((credit, index) => ({
      index,
      line: {
        credit,
        figure: creditFigure(credit, facts),
        source: {
          title: `Manual práctico de Renta ${value.manualYear}. Parte 2: ${credit.title.es}`,
          publisher: "Agencia Tributaria",
          url: `${value.folderUrl}/${credit.page}.html`,
          consultedOn,
        },
      },
    }))
    .sort((a, b) => statusOrder[a.line.figure.status] - statusOrder[b.line.figure.status] || a.index - b.index)
    .map((item) => item.line);
}

/** The sum NEVIO can put a figure on. The person still checks each one before typing it in the Renta. */
export function creditsWithFigureMinor(lines: readonly CreditLine[]): number {
  return lines.reduce((sum, line) => sum + (line.figure.status === "amount" ? line.figure.amountMinor : 0), 0);
}
