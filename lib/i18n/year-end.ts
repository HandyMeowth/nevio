import type { UiLocale } from "@/lib/i18n/locale";

export type YearEndText = {
  title: (year: number) => string;
  daysLeft: (days: number) => string;
  intro: string;
  expenseLabel: string;
  expenseHint: (unit: string) => string;
  pensionLabel: string;
  pensionHint: (limit: string) => string;
  savingLabel: string;
  realCost: (spent: string, net: string) => string;
  move: string;
  before: string;
  after: string;
  caveat: string;
  sources: string;
};

export const yearEndText: Record<UiLocale, YearEndText> = {
  es: {
    title: (year) => `Antes del 31 de diciembre de ${year}`,
    daysLeft: (days) => (days === 1 ? "Último día" : `Quedan ${days} días`),
    intro: "Dos decisiones que aún puedes tomar este año. Mueve los controles y mira cuánto baja tu Renta.",
    expenseLabel: "Adelantar un gasto de la actividad",
    expenseHint: (unit) => `Sin IVA, con factura a tu nombre y fecha de este año: software, formación, material. Un equipo nuevo de hasta ${unit} por unidad se deduce entero; uno más caro se reparte en varios años.`,
    pensionLabel: "Aportar a un plan de pensiones",
    pensionHint: (limit) => `Hasta ${limit} en cualquier plan. Por encima, solo cuenta en un plan para autónomos (PPES).`,
    savingLabel: "Pagarías de menos",
    realCost: (spent, net) => `Pones ${spent} y, con el ahorro, te cuesta en realidad ${net}.`,
    move: "Mueve un control para ver el efecto.",
    before: "Tu Renta hoy",
    after: "Con estas decisiones",
    caveat: "Estimación de la cuota del año, antes de retenciones y pagos fraccionados. Un gasto solo cuenta si sirve a tu actividad. El dinero de un plan de pensiones queda bloqueado hasta la jubilación, salvo los casos que marca la ley. NEVIO no da asesoramiento fiscal.",
    sources: "Fuentes:",
  },
  en: {
    title: (year) => `Before 31 December ${year}`,
    daysLeft: (days) => (days === 1 ? "Last day" : `${days} days left`),
    intro: "Two decisions you can still take this year. Move the controls and see how far your income tax drops.",
    expenseLabel: "Bring an expense of the activity forward",
    expenseHint: (unit) => `Without VAT, invoiced to you and dated this year: software, training, supplies. A new item up to ${unit} a unit is deducted in full; a dearer one is spread over several years.`,
    pensionLabel: "Pay into a pension plan",
    pensionHint: (limit) => `Up to ${limit} in any plan. Above that, only a plan for the self-employed (PPES) counts.`,
    savingLabel: "You would pay less",
    realCost: (spent, net) => `You put in ${spent} and, with the saving, it really costs you ${net}.`,
    move: "Move a control to see the effect.",
    before: "Your income tax today",
    after: "With these decisions",
    caveat: "An estimate of the year's tax, before withholdings and payments on account. An expense only counts if it serves your activity. Money in a pension plan stays locked until retirement, except in the cases the law sets. NEVIO gives no tax advice.",
    sources: "Sources:",
  },
};
