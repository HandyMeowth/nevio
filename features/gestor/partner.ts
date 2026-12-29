/**
 * The partner gestoría that files for NEVIO's customers. Agreed in writing with Ayuda T Pymes on
 * 8 December 2026: 20% off their recurring services for one year, through a landing page of theirs.
 * Until their landing page is live, a request the person agrees to send goes to `requestEmail`, an address
 * Ayuda T Pymes gave for NEVIO's customers on 22 December 2026. With neither set, the card keeps
 * collecting requests for Benoit. They serve in English too, with written advice only (Dana, 18 December 2026).
 * They are a Colaborador Social of the AEAT and agreed to NEVIO saying so (Dana, 28 December 2026).
 */
export const gestorPartner = {
  name: "Ayuda T Pymes",
  landingUrl: null as string | null,
  requestEmail: "nevio@ayudatpymes.net" as string | null,
  discountPercent: 20,
  months: 12,
  /**
   * Their horizontal logo, the file they sent, unchanged (28 December 2026). Their rules: never deform it,
   * recolour it or add an effect, and send them a preview before publishing any new placement.
   */
  logo: { src: "/brand/partners/ayuda-t-pymes.svg", width: 1200, height: 153 },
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
      "Una persona usuaria de NEVIO quiere que Ayuda T Pymes presente por ella. Ha aceptado que os enviemos estos datos.",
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

/**
 * The person's own copy of the request: what was sent, what happens next, and how to file without the
 * partner. In the language they use NEVIO in.
 */
export function partnerRequestCopy(input: { partnerName: string; need: GestorNeed; locale: "es" | "en"; discountPercent: number; months: number; appUrl: string }): { subject: string; text: string } {
  const taxes = `${input.appUrl}/taxes`;
  if (input.locale === "en") {
    const need = { quarterly: "Quarterly returns (303 and 130)", renta: "The Renta", both: "Quarterly returns and the Renta" }[input.need];
    return {
      subject: `Your request to ${input.partnerName}`,
      text: [
        "Hello,",
        "",
        `Your request has gone to ${input.partnerName}, NEVIO's partner gestoría. We sent them only your email, what you need (${need}) and your language.`,
        "",
        "What happens next:",
        `1. ${input.partnerName} writes to you at this address with their offer: ${input.discountPercent}% off their recurring services for ${input.months} months.`,
        "2. If you sign up, give them read-only access to your figures from Settings in NEVIO.",
        "",
        "If you decide not to go ahead, nothing changes in NEVIO. You can still:",
        `- file yourself: download the official file on Taxes and import it on the AEAT Sede (${taxes});`,
        "- or send your own gestor the quarter's dossier (record books, Modelo 303 boxes, Modelo 349 and invoices), from the same page.",
        "",
        "NEVIO",
      ].join("\n"),
    };
  }
  return {
    subject: `Tu solicitud a ${input.partnerName}`,
    text: [
      "Hola,",
      "",
      `Tu solicitud ha llegado a ${input.partnerName}, la gestoría colaboradora de NEVIO. Solo les hemos enviado tu correo, lo que necesitas (${needLabels[input.need]}) y tu idioma.`,
      "",
      "Qué pasa ahora:",
      `1. ${input.partnerName} te escribe a este correo con su propuesta: un ${input.discountPercent} % de descuento en sus servicios recurrentes durante ${input.months} meses.`,
      "2. Si contratas, dales acceso de solo lectura a tus cifras desde Ajustes en NEVIO.",
      "",
      "Si al final no sigues con ellos, no cambia nada en NEVIO. Puedes:",
      `- presentar tú: descarga el fichero oficial en Impuestos y lo importas en la Sede de la AEAT (${taxes});`,
      "- o enviar a tu propio gestor el dossier del trimestre (libros registro, casillas del 303, modelo 349 y facturas), desde la misma página.",
      "",
      "NEVIO",
    ].join("\n"),
  };
}
