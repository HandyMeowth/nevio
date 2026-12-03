import type { UiLocale } from "@/lib/i18n/locale";

export type ChecksText = {
  title: (quarter: number) => string;
  intro: (count: number) => string;
  invoiceTitle: (count: number) => string;
  invoiceBody: string;
  carTitle: (count: number) => string;
  carBody: (percent: number) => string;
  giftsTitle: string;
  giftsBody: string;
  note: string;
  seeMovements: string;
  addDocuments: string;
  source: string;
};

export const checksText: Record<UiLocale, ChecksText> = {
  en: {
    title: (quarter) => `Before you deduct the VAT of quarter ${quarter}`,
    intro: (count) => `NEVIO counts as deductible the VAT of ${count} business ${count === 1 ? "expense" : "expenses"} of this quarter. Three points can lower that amount.`,
    invoiceTitle: (count) => `${count} ${count === 1 ? "expense has" : "expenses have"} no document attached`,
    invoiceBody: "You can deduct VAT only when you hold the complete invoice. A simplified receipt is not always enough. Attach the invoice to the movement, or remove its VAT.",
    carTitle: (count) => `${count} transport ${count === 1 ? "expense" : "expenses"}`,
    carBody: (percent) => `For a car you also use in private, the law presumes ${percent} % of use in the activity. NEVIO counts 100 %. If that is your case, deduct ${percent} % unless you can prove more.`,
    giftsTitle: "Gifts to clients",
    giftsBody: "VAT on goods you give to clients as a courtesy is not deductible. NEVIO cannot recognise these expenses: check them yourself.",
    note: "These are reminders of the rules. NEVIO changes no figure because of them, and does not decide what you can deduct.",
    seeMovements: "See the movements of the quarter",
    addDocuments: "Attach documents",
    source: "Source: Agencia Tributaria",
  },
  es: {
    title: (quarter) => `Antes de deducir el IVA del trimestre ${quarter}`,
    intro: (count) => `NEVIO cuenta como deducible el IVA de ${count} ${count === 1 ? "gasto" : "gastos"} de la actividad de este trimestre. Tres puntos pueden reducir ese importe.`,
    invoiceTitle: (count) => `${count} ${count === 1 ? "gasto no tiene" : "gastos no tienen"} documento asociado`,
    invoiceBody: "Solo puedes deducir el IVA si tienes la factura completa. Un ticket o factura simplificada no siempre basta. Asocia la factura al movimiento, o quítale el IVA.",
    carTitle: (count) => `${count} ${count === 1 ? "gasto" : "gastos"} de transporte`,
    carBody: (percent) => `Para un turismo que también usas en privado, la ley presume un ${percent} % de uso en la actividad. NEVIO cuenta el 100 %. Si es tu caso, deduce el ${percent} %, salvo que puedas probar más.`,
    giftsTitle: "Regalos a clientes",
    giftsBody: "El IVA de los bienes que regalas a clientes como atención no es deducible. NEVIO no puede reconocer estos gastos: revísalos tú.",
    note: "Son recordatorios de las reglas. NEVIO no cambia ninguna cifra por ellos, ni decide qué puedes deducir.",
    seeMovements: "Ver los movimientos del trimestre",
    addDocuments: "Asociar documentos",
    source: "Fuente: Agencia Tributaria",
  },
};
