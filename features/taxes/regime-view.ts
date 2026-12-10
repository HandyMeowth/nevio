import type { TaxRegime, VatRegime } from "@/features/profile/account";

const vatCaveat = {
  en: "The VAT below is only right if you are in the general VAT regime.",
  es: "El IVA de abajo solo es correcto si estás en régimen general de IVA.",
};

/** Regimes where NEVIO's Modelo 303 is not the return it prepares. Null, unknown and general keep it. */
export function keepsGeneralVat(regime: VatRegime | null | undefined): boolean {
  return regime == null || regime === "general" || regime === "unknown";
}

/**
 * What the taxes screen and the overview reserve show for one activity.
 * Under módulos the instalment is the Modelo 131. Outside the general VAT regime
 * the Modelo 303 is not the return NEVIO prepares. The calculations stay as they are.
 */
export function taxesScreen(tax: TaxRegime | null | undefined, vat: VatRegime | null | undefined = null) {
  const modules = tax === "modules";
  const modelo303 = keepsGeneralVat(vat);
  return {
    modelo130: !modules,
    renta: !modules,
    modelo303,
    vatChecks: modelo303,
    modelo390: modelo303,
    vatOnly: modules && modelo303,
    incomeTaxOnly: !modules && !modelo303,
    nothingQuarterly: modules && !modelo303,
    /** Null and unknown still show the 303, with a line that it is only right in the general regime. */
    vatCaution: modelo303 && (vat === null || vat === "unknown"),
    incomeTaxReserve: !modules,
    vatReserve: modelo303,
  };
}

/** The amount the overview asks the person to set aside. Null when neither part applies. */
export function shownReserve(
  estimate: { vatMinor: number; incomeTaxMinor: number; totalMinor: number },
  tax: TaxRegime | null | undefined,
  vat: VatRegime | null | undefined = null,
): number | null {
  const income = tax === "modules" ? 0 : estimate.incomeTaxMinor;
  const valueAdded = keepsGeneralVat(vat) ? estimate.vatMinor : 0;
  if (tax === "modules" && !keepsGeneralVat(vat)) {
    return null;
  }
  if (tax === "modules") {
    return valueAdded;
  }
  if (!keepsGeneralVat(vat)) {
    return income;
  }
  return estimate.totalMinor;
}

/**
 * The módulos note mentions the VAT below. Keep that sentence only where a Modelo 303 is shown and
 * the VAT regime was never confirmed as general: said to someone who answered "general", it doubts
 * their own answer, and on a screen with no VAT figure there is nothing "below".
 */
export function modulesNoteOnTaxes(note: string, showVatLine: boolean): string {
  if (showVatLine) {
    return note;
  }
  return note.replace(` ${vatCaveat.en}`, "").replace(` ${vatCaveat.es}`, "");
}
