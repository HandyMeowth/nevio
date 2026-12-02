import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const retaBracketsSubject = "reta.brackets";

const consultedOn = "2026-12-02";

const sources = [
  {
    title: "Orden PJC/297/2026 (2026 contribution rules)",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296",
    consultedOn,
  },
  {
    title: "Bases and rates 2026",
    publisher: "Seguridad Social",
    url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/10777/36537",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Monthly net-income edge, in cents. The kind keeps the official strict or inclusive bound. */
export type RetaIncomeBound =
  | { kind: "up-to"; minor: number }
  | { kind: "over-up-to"; overMinor: number; upToMinor: number }
  | { kind: "over-under"; overMinor: number; underMinor: number }
  | { kind: "from-up-to"; fromMinor: number; upToMinor: number }
  | { kind: "over"; overMinor: number };

export type RetaBracket = {
  table: "reduced" | "general";
  bracket: number;
  income: RetaIncomeBound;
  minimumBaseMinor: number;
  maximumBaseMinor: number;
};

export type RetaBracketsValue = {
  brackets: readonly RetaBracket[];
};

export const retaBrackets2026: TaxRule<RetaBracketsValue> = {
  id: "es.reta.brackets.2026",
  jurisdiction: "ES",
  subject: retaBracketsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    brackets: [
      { table: "reduced", bracket: 1, income: { kind: "up-to", minor: 67_000 }, minimumBaseMinor: 65_359, maximumBaseMinor: 71_894 },
      {
        table: "reduced",
        bracket: 2,
        income: { kind: "over-up-to", overMinor: 67_000, upToMinor: 90_000 },
        minimumBaseMinor: 71_895,
        maximumBaseMinor: 90_000,
      },
      {
        table: "reduced",
        bracket: 3,
        income: { kind: "over-under", overMinor: 90_000, underMinor: 116_670 },
        minimumBaseMinor: 84_967,
        maximumBaseMinor: 116_670,
      },
      {
        table: "general",
        bracket: 1,
        income: { kind: "from-up-to", fromMinor: 116_670, upToMinor: 130_000 },
        minimumBaseMinor: 95_098,
        maximumBaseMinor: 130_000,
      },
      {
        table: "general",
        bracket: 2,
        income: { kind: "over-up-to", overMinor: 130_000, upToMinor: 150_000 },
        minimumBaseMinor: 96_078,
        maximumBaseMinor: 150_000,
      },
      {
        table: "general",
        bracket: 3,
        income: { kind: "over-up-to", overMinor: 150_000, upToMinor: 170_000 },
        minimumBaseMinor: 96_078,
        maximumBaseMinor: 170_000,
      },
      {
        table: "general",
        bracket: 4,
        income: { kind: "over-up-to", overMinor: 170_000, upToMinor: 185_000 },
        minimumBaseMinor: 114_379,
        maximumBaseMinor: 185_000,
      },
      {
        table: "general",
        bracket: 5,
        income: { kind: "over-up-to", overMinor: 185_000, upToMinor: 203_000 },
        minimumBaseMinor: 120_915,
        maximumBaseMinor: 203_000,
      },
      {
        table: "general",
        bracket: 6,
        income: { kind: "over-up-to", overMinor: 203_000, upToMinor: 233_000 },
        minimumBaseMinor: 127_451,
        maximumBaseMinor: 233_000,
      },
      {
        table: "general",
        bracket: 7,
        income: { kind: "over-up-to", overMinor: 233_000, upToMinor: 276_000 },
        minimumBaseMinor: 135_621,
        maximumBaseMinor: 276_000,
      },
      {
        table: "general",
        bracket: 8,
        income: { kind: "over-up-to", overMinor: 276_000, upToMinor: 319_000 },
        minimumBaseMinor: 143_791,
        maximumBaseMinor: 319_000,
      },
      {
        table: "general",
        bracket: 9,
        income: { kind: "over-up-to", overMinor: 319_000, upToMinor: 362_000 },
        minimumBaseMinor: 151_961,
        maximumBaseMinor: 362_000,
      },
      {
        table: "general",
        bracket: 10,
        income: { kind: "over-up-to", overMinor: 362_000, upToMinor: 405_000 },
        minimumBaseMinor: 160_131,
        maximumBaseMinor: 405_000,
      },
      {
        table: "general",
        bracket: 11,
        income: { kind: "over-up-to", overMinor: 405_000, upToMinor: 600_000 },
        minimumBaseMinor: 173_203,
        maximumBaseMinor: 510_120,
      },
      { table: "general", bracket: 12, income: { kind: "over", overMinor: 600_000 }, minimumBaseMinor: 192_810, maximumBaseMinor: 510_120 },
    ],
  },
  sources,
  assumptions: [
    "The bracket is selected from monthly net income in cents. Zero and a loss are at or below 670 EUR, so they use reduced bracket 1.",
    "Reduced bracket 3 is over 900 EUR and under 1,166.70 EUR. General bracket 1 starts at 1,166.70 EUR.",
    "There is no 2027 bracket table. The 2027 tables are not published.",
  ],
  status: "reviewed",
};

export const retaBracketsRegistry = createRuleRegistry([retaBrackets2026]);
