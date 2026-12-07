import type { AnnualEntries } from "@/features/profile/annual-entries";
import type { AnnualEstimate } from "@/features/taxes/annual-estimate";

/** Where each NEVIO figure goes in Renta Web, by the path of its menus, which does not change from year to year. */
export type GuideRowId = "activity" | "instalments" | "employment" | "savings" | "gains" | "rental" | "donations" | "family" | "regional" | "joint";

export type GuideRow = {
  id: GuideRowId;
  /** The NEVIO figure to check or type, when there is one. */
  amountMinor: number | null;
  /** Renta Web brings it from the tax data: check it rather than type it. */
  prefilled: boolean;
};

export function rentaWebGuide(entries: AnnualEntries, estimate: AnnualEstimate | null): GuideRow[] {
  const rows: GuideRow[] = [
    { id: "activity", amountMinor: estimate ? estimate.activity.netMinor : null, prefilled: false },
    { id: "instalments", amountMinor: entries.instalmentsMinor, prefilled: true },
  ];
  if (entries.employmentNetMinor !== null) rows.push({ id: "employment", amountMinor: entries.employmentNetMinor, prefilled: true });
  if (entries.savingsBaseMinor !== null) {
    rows.push({ id: "savings", amountMinor: entries.savingsBaseMinor, prefilled: true });
    rows.push({ id: "gains", amountMinor: null, prefilled: false });
  }
  if (entries.rentalNetMinor !== null) rows.push({ id: "rental", amountMinor: entries.rentalNetMinor, prefilled: false });
  if (entries.donationsMinor) rows.push({ id: "donations", amountMinor: entries.donationsMinor, prefilled: true });
  if (entries.familyCreditsMinor) rows.push({ id: "family", amountMinor: entries.familyCreditsMinor, prefilled: false });
  if (entries.regionalCreditsMinor) rows.push({ id: "regional", amountMinor: entries.regionalCreditsMinor, prefilled: false });
  if (entries.spouseGeneralBaseMinor !== null) rows.push({ id: "joint", amountMinor: null, prefilled: false });
  return rows;
}
