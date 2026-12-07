import { z } from "zod";

/**
 * The figures of a fiscal year that no bank movement carries: what was already paid in quarterly
 * instalments, the employment income and its withholdings, and the savings base.
 *
 * Every amount may be absent. Absent is not zero: the estimate says what it was not told rather
 * than quietly assuming nothing was paid.
 */
export type AnnualEntries = {
  fiscalYear: number;
  instalmentsMinor: number | null;
  employmentNetMinor: number | null;
  employmentWithholdingsMinor: number | null;
  savingsBaseMinor: number | null;
  savingsWithholdingsMinor: number | null;
};

const amountSchema = z
  .number()
  .int("Enter an amount in euros.")
  .min(0, "An amount cannot be negative.")
  // Ten million euros in cents: beyond this the figure is a typo, not a tax return.
  .max(1_000_000_000, "Check that amount.")
  .nullable()
  .default(null);

export const annualEntriesSchema = z.object({
  fiscalYear: z.number().int().min(2020).max(2100),
  instalmentsMinor: amountSchema,
  employmentNetMinor: amountSchema,
  employmentWithholdingsMinor: amountSchema,
  savingsBaseMinor: amountSchema,
  savingsWithholdingsMinor: amountSchema,
});

export type AnnualEntriesInput = z.infer<typeof annualEntriesSchema>;

export const emptyAnnualEntries = (fiscalYear: number): AnnualEntries => ({
  fiscalYear,
  instalmentsMinor: null,
  employmentNetMinor: null,
  employmentWithholdingsMinor: null,
  savingsBaseMinor: null,
  savingsWithholdingsMinor: null,
});

/** The state the yearly figures form reads back. Kept out of the "use server" file. */
export type AnnualEntriesFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Record<string, string>;
};

export const annualEntriesIdleState: AnnualEntriesFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

/**
 * Withholdings without the income they were taken from is a half-entered form, and it would show
 * as a refund NEVIO cannot justify. The screen asks for the pair.
 */
export function entriesAreCoherent(entries: AnnualEntries): boolean {
  const employmentHalf =
    entries.employmentWithholdingsMinor !== null && entries.employmentNetMinor === null;
  const savingsHalf =
    entries.savingsWithholdingsMinor !== null && entries.savingsBaseMinor === null;
  return !employmentHalf && !savingsHalf;
}
