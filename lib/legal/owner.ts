/**
 * Who is legally responsible for NEVIO. Spanish law asks a website to show this.
 * These are public details, not secrets. While a required field is empty, the legal pages
 * show a notice that they are drafts.
 */
export type LegalOwner = {
  /** Full name, or company name. */
  name: string;
  /** NIF or CIF. */
  taxId: string;
  /** Postal address. */
  address: string;
  /** Contact email for privacy requests. */
  email: string;
  /** Optional. Where the Supabase project stores data, for example "Frankfurt (EU)". */
  dataRegion: string;
};

export const legalOwner: LegalOwner = {
  // The same details as the legal notice of the other Stackedge sites (stackedge.ai/legal).
  name: "Stackedge, autónomo registrado en España",
  taxId: "ESY5818456E",
  address: "Barcelona, 08026, España",
  email: "hello@stackedge.ai",
  // Read in the Supabase project settings on 2 December 2026.
  dataRegion: "West EU (Ireland)",
};

/** The date the legal texts were last changed, as YYYY-MM-DD. */
export const legalUpdatedOn = "2026-12-03";
// Later on the same day: the "Document reading" section was added to the privacy policy.

export function legalOwnerReady(owner: LegalOwner): boolean {
  return [owner.name, owner.taxId, owner.address, owner.email].every((value) => value.trim() !== "");
}
