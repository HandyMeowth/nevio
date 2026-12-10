import type { TaxRegime, VatRegime } from "@/features/profile/account";
import { coreFilingModels, type FilingModel } from "@/features/taxes/rules/es/filing-deadlines";
import { euCountries } from "@/features/taxes/modelo349";
import type { UiLocale } from "@/lib/i18n/locale";

/**
 * The returns a person has to file, from what NEVIO sees: 130 and 303 always; 111 when the
 * activity pays professionals, 115 when it pays rent, 349 when it invoices clients elsewhere in
 * the EU without Spanish VAT. Nothing is listed on a guess.
 */
export function relevantFilingModels(input: {
  businessRows: readonly { category: string; amountMinor: number }[];
  invoices: readonly { clientCountry: string | undefined; lines: readonly { vatTreatment: string }[] }[];
}): FilingModel[] {
  const models: FilingModel[] = [...coreFilingModels];
  if (input.businessRows.some((row) => row.amountMinor < 0 && row.category === "professional_services")) {
    models.push("111");
  }
  if (input.businessRows.some((row) => row.amountMinor < 0 && row.category === "rent")) {
    models.push("115");
  }
  if (input.invoices.some((invoice) => euCountries.has((invoice.clientCountry ?? "ES").toUpperCase()) && invoice.lines.some((line) => line.vatTreatment === "no_vat"))) {
    models.push("349");
  }
  return models.sort();
}

/** Under módulos the quarterly income-tax form on the calendar is the 131. Direct, unknown and null keep the 130. */
export function filingModelsForRegime(models: readonly FilingModel[], regime: TaxRegime | null | undefined): FilingModel[] {
  if (regime !== "modules") {
    return [...models];
  }
  return models.map((model) => (model === "130" ? "131" : model));
}

const modelo303DeadlineCopy = {
  es: "NEVIO no prepara el Modelo 303 en tu régimen de IVA. Si estás obligado a presentarlo, la fecha es esta.",
  en: "NEVIO does not prepare the Modelo 303 in your VAT regime. If you have to file it, this is the date.",
} as const;

/**
 * One line under the deadline list when NEVIO does not prepare the Modelo 303.
 * General, unknown and null get none. The date stays on the calendar and in reminders:
 * filingModelsForRegime is unchanged, so the emailed models stay the same.
 */
export function modelo303DeadlineNote(regime: VatRegime | null | undefined, locale: UiLocale): string | null {
  if (regime !== "recargo_equivalencia" && regime !== "simplificado" && regime !== "agricultura" && regime !== "other") {
    return null;
  }
  return modelo303DeadlineCopy[locale];
}
