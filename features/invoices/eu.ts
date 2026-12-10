import { euCountries } from "@/features/taxes/modelo349";

/** The words the invoicing rules ask for when the client declares the VAT (Reglamento de facturación, art. 6.1.m). */
export const reverseChargeMention = "Inversión del sujeto pasivo";

/** A client established in another EU member state. Spain is not in the set. */
export function isOtherEuCountry(country: string | null | undefined): boolean {
  return euCountries.has((country ?? "").toUpperCase());
}

/** The VIES prefix of a member state: Greece is EL there, not GR. */
export function viesPrefix(country: string): string {
  const code = country.toUpperCase();
  return code === "GR" ? "EL" : code;
}

/** A tax number as VIES writes it for this country: the prefix, then the number, with no spaces or dots. */
export function viesNumber(country: string, taxId: string): string {
  const prefix = viesPrefix(country);
  const clean = taxId.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return clean.startsWith(prefix) ? clean : `${prefix}${clean}`;
}

/**
 * An invoice to a business in another EU country with lines without Spanish VAT: the client declares
 * that VAT. The invoice must then carry the reverse charge mention and both EU VAT numbers.
 */
export function isIntraEuReverseCharge(clientCountry: string | null | undefined, treatments: readonly string[]): boolean {
  return isOtherEuCountry(clientCountry) && treatments.some((treatment) => treatment === "no_vat");
}

/** The legal note with the reverse charge mention in front, unless the user already wrote it. */
export function withReverseChargeMention(note: string): string {
  if (/inversi[oó]n\s+del\s+sujeto\s+pasivo/i.test(note)) {
    return note;
  }
  return note === "" ? `${reverseChargeMention}.` : `${reverseChargeMention}. ${note}`;
}

export type ViesResult = "valid" | "invalid" | "unavailable";

/**
 * Asks the European Commission's VIES service whether a VAT number is valid for intra-EU operations.
 * Any network error, timeout or unexpected answer is "unavailable": the user is told it could not be checked.
 */
export async function checkVies(country: string, taxId: string, fetcher: typeof fetch = fetch): Promise<ViesResult> {
  const full = viesNumber(country, taxId);
  const prefix = full.slice(0, 2);
  const number = full.slice(2);
  if (number.length < 2) {
    return "invalid";
  }
  try {
    const response = await fetcher(`https://ec.europa.eu/taxation_customs/vies/rest-api/ms/${prefix}/vat/${encodeURIComponent(number)}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!response.ok) {
      return "unavailable";
    }
    const body: unknown = await response.json();
    if (typeof body !== "object" || body === null) {
      return "unavailable";
    }
    const record = body as { isValid?: unknown; userError?: unknown };
    if (record.isValid === true) {
      return "valid";
    }
    // A number that does not exist comes back with userError "INVALID". Other codes (MS_UNAVAILABLE, TIMEOUT...) mean the member state's system did not answer.
    if (record.isValid === false && (record.userError === undefined || record.userError === "INVALID")) {
      return "invalid";
    }
    return "unavailable";
  } catch {
    return "unavailable";
  }
}
