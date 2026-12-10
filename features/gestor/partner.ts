/**
 * The partner gestoría that files for NEVIO's customers. Agreed in writing with Ayuda T on
 * 8 December 2026: 20% off their recurring services for one year, through a landing page of theirs.
 * While `landingUrl` is null the gestor card keeps collecting requests by email.
 */
export const gestorPartner = {
  name: "Ayuda T",
  landingUrl: null as string | null,
  discountPercent: 20,
  months: 12,
} as const;

/** The partner's landing page, tagged so their CRM knows the lead comes from NEVIO. */
export function partnerLink(landingUrl: string, need: "quarterly" | "renta" | "both"): string {
  const url = new URL(landingUrl);
  url.searchParams.set("utm_source", "nevio");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", need);
  return url.toString();
}

/** The quarterly option on the gestor card. The stored value stays "quarterly"; only the label names 131 under módulos. */
export function quarterlyNeedLabel(locale: "en" | "es", modules: boolean): string {
  if (locale === "es") {
    return modules ? "Trimestrales (303 y 131)" : "Trimestrales (303 y 130)";
  }
  return modules ? "Quarterly returns (303 and 131)" : "Quarterly returns (303 and 130)";
}
