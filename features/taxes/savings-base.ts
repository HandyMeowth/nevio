import type { RuleSource } from "@/features/taxes/rules/types";

export const savingsBaseSources: RuleSource[] = [
  {
    title: "Ley 35/2006 del IRPF, artículo 49: integración y compensación de rentas en la base imponible del ahorro",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn: "2026-12-07",
  },
];

/** Share of the other group's positive balance a negative balance can offset (art. 49 LIRPF). */
export const crossOffsetPercent = 25;

export type SavingsBaseInput = {
  /** Interest from accounts and deposits, before withholding. */
  interestMinor: number;
  /** Dividends, before withholding. */
  dividendsMinor: number;
  /** Gains from selling shares, funds or ETFs. */
  gainsMinor: number;
  /** Losses from selling shares, funds or ETFs, as a positive amount. */
  lossesMinor: number;
};

export type SavingsBaseResult = {
  baseMinor: number;
  /** Negative balances left after the 25% offsets: carried to the next four years. */
  carriedForwardMinor: number;
};

/**
 * The savings base from its two groups: income from capital (interest, dividends) and gains or
 * losses from selling assets. Each group nets on its own; a negative group offsets the other's
 * positive balance up to 25% of it. What is left is carried forward, not lost.
 */
export function savingsBase(input: SavingsBaseInput): SavingsBaseResult {
  let capital = input.interestMinor + input.dividendsMinor;
  let transfers = input.gainsMinor - input.lossesMinor;
  let carried = 0;
  if (transfers < 0 && capital > 0) {
    const used = Math.min(-transfers, Math.floor((capital * crossOffsetPercent) / 100));
    capital -= used;
    transfers += used;
  } else if (capital < 0 && transfers > 0) {
    const used = Math.min(-capital, Math.floor((transfers * crossOffsetPercent) / 100));
    transfers -= used;
    capital += used;
  }
  if (capital < 0) {
    carried += -capital;
    capital = 0;
  }
  if (transfers < 0) {
    carried += -transfers;
    transfers = 0;
  }
  return { baseMinor: capital + transfers, carriedForwardMinor: carried };
}
