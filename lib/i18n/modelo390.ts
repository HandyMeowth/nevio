import type { UiLocale } from "@/lib/i18n/locale";

export const modelo390Text: Record<UiLocale, {
  section: string;
  title: string;
  intro: string;
  charged: string;
  rate: (rate: number) => string;
  base: string;
  vat: string;
  chargedTotal: string;
  deductible: string;
  quarters: string;
  quarter: (quarter: number) => string;
  missing: string;
  toPay: string;
  credit: string;
  paid: string;
  endCredit: string;
  notes: string[];
  guide: string;
}> = {
  es: {
    section: "Resumen anual del IVA (Modelo 390)",
    title: "Tu Modelo 390 de 2026",
    intro: "La suma de tus cuatro Modelos 303 del año. Se presenta en enero de 2027, en el mismo plazo que el 303 del cuarto trimestre.",
    charged: "IVA devengado, régimen general",
    rate: (rate) => `Al ${rate} %`,
    base: "Base imponible",
    vat: "Cuota",
    chargedTotal: "Total IVA devengado",
    deductible: "IVA deducible en operaciones interiores corrientes",
    quarters: "Resultado de cada trimestre",
    quarter: (quarter) => `${quarter}.º trimestre`,
    missing: "Sin estimación",
    toPay: "a ingresar",
    credit: "a compensar",
    paid: "Total ingresado en el año",
    endCredit: "Saldo a tu favor al final del año",
    notes: [
      "Comprueba que estas cifras coinciden con los Modelos 303 que presentaste. Si presentaste otras, el 390 lleva las tuyas.",
      "NEVIO no prepara todavía el fichero del 390: copia estas cifras en el formulario de la Sede.",
      "Algunos autónomos no tienen que presentarlo, solo en casos muy concretos. Lo explica la guía.",
    ],
    guide: "Quién presenta el Modelo 390",
  },
  en: {
    section: "Annual VAT summary (Modelo 390)",
    title: "Your 2026 Modelo 390",
    intro: "The sum of your four Modelo 303 returns of the year. It is filed in January 2027, in the same window as the fourth-quarter Modelo 303.",
    charged: "VAT charged, general regime",
    rate: (rate) => `At ${rate}%`,
    base: "Taxable base",
    vat: "VAT",
    chargedTotal: "Total VAT charged",
    deductible: "Deductible VAT on current domestic purchases",
    quarters: "Result of each quarter",
    quarter: (quarter) => `Quarter ${quarter}`,
    missing: "No estimate",
    toPay: "to pay",
    credit: "to carry forward",
    paid: "Total paid in the year",
    endCredit: "Credit in your favour at year end",
    notes: [
      "Check that these figures match the Modelo 303 returns you filed. If you filed others, the 390 carries yours.",
      "NEVIO does not prepare the 390 file yet: copy these figures into the form on the Sede.",
      "Some autónomos do not have to file it, in very specific cases only. The guide explains them.",
    ],
    guide: "Who files Modelo 390",
  },
};
