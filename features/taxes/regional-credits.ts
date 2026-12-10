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
  | {
      kind: "fixed";
      amountMinor: number;
      /** Counted per child born this year, or per child born this year or in the two before. */
      per?: "newborn" | "recent-child";
      /** Given in the year the person first registers the activity. */
      fact?: "new-registration";
    }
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
      /** A cap as a share of the community's own tax (cuota íntegra autonómica). Stated, never turned into a figure. */
      quotaLimitPercent?: number;
      /** The rent has to be more than this share of the base. */
      minRentSharePercent?: number;
      /** A higher rate and ceiling up to an age. Without the age NEVIO keeps the general ones. */
      young?: { maxAge: number; percent: number; maxMinor: number };
    }
  | { kind: "full"; of: CreditText; maxMinor?: number }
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
  /** True when age is the only way in: past it the credit is ruled out, not left to check. */
  ageIsOnlyRoute?: boolean;
  /** Parents filing on their own split it, so NEVIO shows the whole as a ceiling, not as the person's amount. */
  shared?: boolean;
  /** General base plus savings base less the personal and family allowance, on a single return. */
  netBaseLimitMinor?: number;
  /** General base plus savings base, on a single return. */
  baseLimitMinor?: number;
  /** From this base the credit shrinks until it is nothing at the limit. In between, NEVIO shows a ceiling to check. */
  taperFromMinor?: number;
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
  /** Children born this year or in the two before it. */
  recentChildren: number;
  /** The activity was registered this year. */
  registeredThisYear: boolean;
  /** General base plus savings base less the allowance. Null without an estimate. */
  netBaseMinor: number | null;
  /** General base plus savings base. Null without an estimate. */
  grossBaseMinor: number | null;
};

/**
 * - amount: NEVIO has the figures the credit is worked out from. The conditions it cannot see still apply.
 * - check: the person has to look at the conditions or bring a figure. `upToMinor` is the ceiling, when the page gives one.
 * - excluded: a limit NEVIO can see rules it out.
 */
export type CreditFigure =
  | { status: "amount"; amountMinor: number }
  | { status: "check"; upToMinor: number | null }
  | { status: "excluded"; reason: CreditExclusion };

export type CreditExclusion = "net-base" | "base" | "age" | "rent-share";

function percentOf(amountMinor: number, percent: number): number {
  return Math.round((amountMinor * percent) / 100);
}

/** The ceiling the page states in euros. A cap tied to the year's tax moves with it, so it is said in words only. */
function ceiling(amount: Extract<CreditAmount, { kind: "percent" }>): number | null {
  const caps: number[] = [];
  if (amount.maxMinor !== undefined) caps.push(amount.maxMinor);
  if (amount.basisMaxMinor !== undefined) caps.push(percentOf(amount.basisMaxMinor, amount.percent));
  return caps.length > 0 ? Math.min(...caps) : null;
}

/** One credit against what NEVIO knows. It never guesses a figure the person has to bring. */
export function creditFigure(credit: RegionalCredit, facts: CreditFacts): CreditFigure {
  const figure = wholeFigure(credit, facts);
  const tapered = credit.taperFromMinor !== undefined && facts.grossBaseMinor !== null && facts.grossBaseMinor > credit.taperFromMinor;
  return tapered && figure.status === "amount" ? { status: "check", upToMinor: figure.amountMinor } : figure;
}

function wholeFigure(credit: RegionalCredit, facts: CreditFacts): CreditFigure {
  if (credit.ageIsOnlyRoute && credit.maxAge !== undefined && facts.age !== null && facts.age > credit.maxAge) {
    return { status: "excluded", reason: "age" };
  }
  if (credit.netBaseLimitMinor !== undefined && facts.netBaseMinor !== null && facts.netBaseMinor > credit.netBaseLimitMinor) {
    return { status: "excluded", reason: "net-base" };
  }
  if (credit.baseLimitMinor !== undefined && facts.grossBaseMinor !== null && facts.grossBaseMinor > credit.baseLimitMinor) {
    return { status: "excluded", reason: "base" };
  }
  // Past the age NEVIO can check, another route may still open the credit: it stays a "check".
  const ageOk = credit.maxAge === undefined || (facts.age !== null && facts.age <= credit.maxAge);
  const amount = credit.amount;
  if (amount.kind === "fixed") {
    if (amount.per) {
      const count = amount.per === "newborn" ? facts.newborns : facts.recentChildren;
      if (count > 0) {
        const worked = amount.amountMinor * count;
        return credit.shared ? { status: "check", upToMinor: worked } : { status: "amount", amountMinor: worked };
      }
    }
    if (amount.fact === "new-registration" && facts.registeredThisYear && ageOk) {
      return { status: "amount", amountMinor: amount.amountMinor };
    }
    return { status: "check", upToMinor: amount.amountMinor };
  }
  if (amount.kind === "percent") {
    const top = ceiling(amount);
    if (amount.fact === "home-rent" && facts.homeRentMinor > 0) {
      if (amount.minRentSharePercent !== undefined && facts.grossBaseMinor !== null && facts.homeRentMinor * 100 <= facts.grossBaseMinor * amount.minRentSharePercent) {
        return { status: "excluded", reason: "rent-share" };
      }
      const young = amount.young && facts.age !== null && facts.age <= amount.young.maxAge ? amount.young : null;
      const worked = percentOf(facts.homeRentMinor, young ? young.percent : amount.percent);
      const cap = young ? young.maxMinor : top;
      const capped = cap === null ? worked : Math.min(cap, worked);
      return ageOk ? { status: "amount", amountMinor: capped } : { status: "check", upToMinor: capped };
    }
    return { status: "check", upToMinor: top };
  }
  if (amount.kind === "full") {
    return { status: "check", upToMinor: amount.maxMinor ?? null };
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
