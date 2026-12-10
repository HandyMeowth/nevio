import type { UiLocale } from "@/lib/i18n/locale";

export type FairRateText = {
  cardTitle: string;
  cardIntro: string;
  target: string;
  targetHint: string;
  expenses: string;
  expensesHint: string;
  hours: string;
  hoursHint: string;
  hoursUnit: (hours: number) => string;
  weeksOff: string;
  weeksUnit: (weeks: number) => string;
  community: string;
  resultLabel: string;
  perHour: string;
  perDay: string;
  perMonth: string;
  perYear: string;
  splitTitle: string;
  net: string;
  incomeTax: string;
  contribution: string;
  expensesShort: string;
  hoursYear: (hours: number) => string;
  vatNote: string;
  tooHigh: string;
  unavailable: string;
};

export const fairRateText: Record<UiLocale, FairRateText> = {
  es: {
    cardTitle: "¿Cobras lo suficiente?",
    cardIntro: "Di cuánto quieres que te quede al mes. NEVIO calcula la tarifa mínima, con tu cuota de autónomos y tu Renta dentro.",
    target: "Quiero que me queden al mes",
    targetHint: "Limpio, después de la Renta y de la cuota.",
    expenses: "Gastos de la actividad al mes",
    expensesHint: "Sin IVA y sin la cuota de autónomos.",
    hours: "Horas que facturas a la semana",
    hoursHint: "Solo trabajo de cliente: ni ventas ni papeleo.",
    hoursUnit: (hours) => `${hours} h`,
    weeksOff: "Semanas sin facturar al año",
    weeksUnit: (weeks) => `${weeks} sem.`,
    community: "Comunidad autónoma",
    resultLabel: "Tu tarifa mínima",
    perHour: "por hora",
    perDay: "por día (8 h)",
    perMonth: "a facturar al mes",
    perYear: "a facturar al año",
    splitTitle: "A dónde va lo que facturas",
    net: "Para ti",
    incomeTax: "Renta (IRPF)",
    contribution: "Cuota de autónomos",
    expensesShort: "Gastos",
    hoursYear: (hours) => `${hours} horas facturadas al año`,
    vatNote: "Importes sin IVA: lo añades en la factura y lo ingresas a Hacienda.",
    tooHigh: "Con esa cifra NEVIO no puede calcular una tarifa. Prueba un importe más bajo.",
    unavailable: "Las reglas de ese año no están disponibles.",
  },
  en: {
    cardTitle: "Do you charge enough?",
    cardIntro: "Say how much you want left each month. NEVIO works out the lowest rate, with your contribution and your income tax inside.",
    target: "I want left each month",
    targetHint: "Take-home, after income tax and the contribution.",
    expenses: "Business expenses a month",
    expensesHint: "Without VAT and without the self-employed contribution.",
    hours: "Hours you invoice a week",
    hoursHint: "Client work only: no sales, no paperwork.",
    hoursUnit: (hours) => `${hours} h`,
    weeksOff: "Weeks a year with no invoicing",
    weeksUnit: (weeks) => `${weeks} wk`,
    community: "Autonomous community",
    resultLabel: "Your lowest rate",
    perHour: "an hour",
    perDay: "a day (8 h)",
    perMonth: "to invoice a month",
    perYear: "to invoice a year",
    splitTitle: "Where what you invoice goes",
    net: "For you",
    incomeTax: "Income tax (IRPF)",
    contribution: "Self-employed contribution",
    expensesShort: "Expenses",
    hoursYear: (hours) => `${hours} invoiced hours a year`,
    vatNote: "Amounts without VAT: you add it to the invoice and pay it over to the tax agency.",
    tooHigh: "NEVIO cannot work out a rate for that figure. Try a lower amount.",
    unavailable: "The rules for that year are not available.",
  },
};
