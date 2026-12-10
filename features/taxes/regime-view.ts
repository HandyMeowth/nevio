import type { TaxRegime } from "@/features/profile/account";

/**
 * What the taxes screen and the overview reserve show for one activity.
 * Under módulos the instalment is the Modelo 131 and the net income is not
 * receipts minus expenses, so those income-tax figures stay off the screen.
 * The calculations themselves are unchanged.
 */
export function taxesScreen(regime: TaxRegime | null | undefined): {
  modelo130: boolean;
  renta: boolean;
  vatOnly: boolean;
} {
  const modules = regime === "modules";
  return { modelo130: !modules, renta: !modules, vatOnly: modules };
}

/** The amount the overview asks the person to set aside. Under módulos that is the quarter's VAT. */
export function shownReserve(
  estimate: { vatMinor: number; totalMinor: number },
  regime: TaxRegime | null | undefined,
): number {
  return regime === "modules" ? estimate.vatMinor : estimate.totalMinor;
}
