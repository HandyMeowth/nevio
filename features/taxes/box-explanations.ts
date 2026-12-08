import { modelo303BoxOrder, type Modelo303Box } from "@/features/taxes/modelo303";
import { modelo303General2026 } from "@/features/taxes/rules/es/modelo-303-general";
import { vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";
import type { UiLocale } from "@/lib/i18n/locale";

export type BoxExplanation = {
  /** Where the figure comes from, in one sentence. */
  from: string;
  /** The rule that decides it, by id. */
  ruleId: string;
};

const rates = vatRates2026.value;
const map = modelo303General2026.value;

/** The box of each rate, read from the rule itself, so a change of mapping changes this text. */
function chargedBoxes(): { rate: number; base: Modelo303Box; amount: Modelo303Box }[] {
  return [
    { rate: rates.rate_4, ...map.charged.rate_4 },
    { rate: rates.rate_10, ...map.charged.rate_10 },
    { rate: rates.rate_21, ...map.charged.rate_21 },
  ];
}

/**
 * Why a box of Modelo 303 holds what it holds. Every sentence names the movements it adds up
 * or the boxes it subtracts, so a user can follow the figure without opening the official text.
 */
export function explainBox(box: Modelo303Box, locale: UiLocale): BoxExplanation {
  const es = locale === "es";
  const general = modelo303General2026.id;
  const charged = chargedBoxes().find((item) => item.base === box || item.amount === box);
  if (charged) {
    const isBase = charged.base === box;
    return {
      ruleId: isBase ? general : vatRates2026.id,
      from: isBase
        ? es
          ? `Suma, sin IVA, de los cobros de tu actividad del trimestre que marcaste al ${charged.rate} %.`
          : `The sum, without VAT, of your business receipts in the quarter that you marked at ${charged.rate}%.`
        : es
          ? `El ${charged.rate} % de la casilla ${charged.base}, redondeado al céntimo.`
          : `${charged.rate}% of box ${charged.base}, rounded to the cent.`,
    };
  }
  const sentences: Record<Modelo303Box, { es: string; en: string; rule?: string }> = {
    "01": { es: "", en: "" },
    "03": { es: "", en: "" },
    "04": { es: "", en: "" },
    "06": { es: "", en: "" },
    "07": { es: "", en: "" },
    "09": { es: "", en: "" },
    "10": {
      es: "Servicios comprados a proveedores de otro país de la UE sin IVA (inversión del sujeto pasivo): su base.",
      en: "Services bought from suppliers in another EU country without VAT (reverse charge): their base.",
    },
    "11": { es: "El 21 % de la casilla 10, que te autorrepercutes.", en: "21% of box 10, which you self-assess." },
    "12": {
      es: "Servicios comprados a proveedores de fuera de la UE sin IVA (inversión del sujeto pasivo): su base.",
      en: "Services bought from suppliers outside the EU without VAT (reverse charge): their base.",
    },
    "13": { es: "El 21 % de la casilla 12, que te autorrepercutes.", en: "21% of box 12, which you self-assess." },
    "27": {
      es: "Suma de las cuotas devengadas: casillas 03, 06, 09, 11 y 13.",
      en: "The VAT due: boxes 03, 06, 09, 11 and 13 added up.",
    },
    "28": {
      es: "Suma, sin IVA, de los pagos de tu actividad del trimestre con datos de IVA, incluidos los servicios de fuera de la UE de la casilla 12.",
      en: "The sum, without VAT, of your business payments in the quarter that carry VAT details, including the non-EU services of box 12.",
    },
    "29": {
      es: "El IVA de esos gastos. NEVIO lo trata todo como deducible y te avisa de los límites; no decide por ti.",
      en: "The VAT on those expenses. NEVIO treats it all as deductible and points out the limits; it does not decide for you.",
    },
    "36": { es: "La base de la casilla 10, que también deduces.", en: "The base of box 10, which you also deduct." },
    "37": { es: "El IVA de la casilla 11, que deduces: el resultado no cambia.", en: "The VAT of box 11, which you deduct: the result does not change." },
    "45": { es: "Casillas 29 y 37: el total deducible de este periodo.", en: "Boxes 29 and 37: the total deductible for this period." },
    "46": { es: "Casilla 27 menos casilla 45.", en: "Box 27 minus box 45." },
    "64": { es: "Igual que la casilla 46: no hay tributación conjunta.", en: "The same as box 46: there is no joint taxation." },
    "66": { es: "Igual que la casilla 64.", en: "The same as box 64." },
    "110": { es: "Lo que escribiste como IVA a compensar de trimestres anteriores.", en: "What you entered as VAT to offset from earlier quarters." },
    "78": {
      es: "La parte de la casilla 110 que se usa aquí. No puede superar la casilla 66, y no se usa si el resultado es negativo.",
      en: "The part of box 110 used here. It cannot exceed box 66, and it is not used when the result is negative.",
    },
    "87": { es: "Casilla 110 menos casilla 78: lo que queda para el próximo trimestre.", en: "Box 110 minus box 78: what is left for the next quarter." },
    "69": { es: "Casilla 66 menos casilla 78.", en: "Box 66 minus box 78." },
    "71": {
      es: "El resultado de la declaración: igual que la casilla 69.",
      en: "The result of the return: the same as box 69.",
    },
  };
  const sentence = sentences[box];
  return { from: es ? sentence.es : sentence.en, ruleId: sentence.rule ?? general };
}

/** Every box of the form has a sentence. A test checks it. */
export function explainedBoxes(locale: UiLocale): { box: Modelo303Box; explanation: BoxExplanation }[] {
  return modelo303BoxOrder.map((box) => ({ box, explanation: explainBox(box, locale) }));
}
