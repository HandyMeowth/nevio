/**
 * The partner gestoría that files for NEVIO's customers. Agreed in writing with Ayuda T on
 * 8 December 2026: 20% off their recurring services for one year, through a landing page of theirs.
 * Until their landing page is live, a request the person agrees to send goes to `requestEmail`, an address
 * Ayuda T gave for NEVIO's customers on 22 December 2026. With neither set, the card keeps
 * collecting requests for Benoit. They serve in English too, with written advice only (Dana, 18 December 2026).
 */
export const gestorPartner = {
  name: "Ayuda T",
  landingUrl: null as string | null,
  requestEmail: "nevio@ayudatpymes.net" as string | null,
  discountPercent: 20,
  months: 12,
} as const;

export type GestorNeed = "quarterly" | "renta" | "both";

/** How the gestor card reaches the partner: their landing page, a request sent to them, or a request kept by NEVIO. */
export function partnerMode(partner: { landingUrl: string | null; requestEmail: string | null }): "landing" | "email" | "collect" {
  if (partner.landingUrl) return "landing";
  return partner.requestEmail && partner.requestEmail.includes("@") ? "email" : "collect";
}

const needLabels: Record<GestorNeed, string> = { quarterly: "Trimestrales (303 y 130)", renta: "Renta", both: "Trimestrales y Renta" };

/**
 * The request the partner receives, in Spanish. Only what the person agreed to send: their email, what they
 * need and the language they use NEVIO in. No figures: the person shares them later with a read-only link.
 */
export function partnerRequest(input: { email: string; need: GestorNeed; locale: "es" | "en"; discountPercent: number; months: number }): { subject: string; text: string } {
  const language = input.locale === "en" ? "inglés (asesoramiento por escrito)" : "español";
  return {
    subject: `NEVIO: un cliente quiere que le presentéis ${needLabels[input.need]}`,
    text: [
      "Hola,",
      "",
      "Una persona usuaria de NEVIO quiere que Ayuda T presente por ella. Ha aceptado que os enviemos estos datos.",
      "",
      `Qué necesita: ${needLabels[input.need]}`,
      `Su correo: ${input.email}`,
      `Idioma: ${language}`,
      "",
      `Viene de NEVIO: ${input.discountPercent} % de descuento en vuestros servicios recurrentes durante ${input.months} meses, como acordamos.`,
      "Respondiendo a este correo le escribís directamente. Si contrata, puede compartiros sus cifras con un enlace de solo lectura desde NEVIO.",
    ].join("\n"),
  };
}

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
