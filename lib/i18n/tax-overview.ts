import type { UiLocale } from "@/lib/i18n/locale";

export type TaxOverviewText = {
  title: (quarter: number, year: number) => string;
  totalLabel: string;
  dueOn: (date: string) => string;
  inDays: (days: number) => string;
  dueToday: string;
  overdue: string;
  both: string;
  vatOnly: string;
  incomeTaxOnly: string;
  seeCalendar: string;
  m130Name: string;
  m130Sub: string;
  m303Name: string;
  m303Sub: string;
  toPay: string;
  toReturn: string;
  carryForward: string;
  nothing: string;
  income: string;
  expenses: string;
  net: string;
  rate: string;
  withheld: string;
  earlier: string;
  reduction: string;
  floor: string;
  negatives: string;
  result: string;
  vatCharged: string;
  vatPaid: string;
  m130Assumption: string;
  m130Missing: string;
  m303Missing: string;
  change130: string;
  boxes303: string;
  file303: string;
  details130: string;
  details303: string;
  detailsTotals: string;
  detailsHint: string;
  /** Folded sections of the Taxes screen: one question per screen, the rest one click away. */
  detailsAnnualReturn: (year: number) => string;
  detailsAnnualReturnHint: string;
  detailsGestor: string;
  estimateNote: string;
};

export const taxOverviewText: Record<UiLocale, TaxOverviewText> = {
  en: {
    title: (quarter, year) => `Quarter ${quarter} of ${year}`,
    totalLabel: "Estimated to pay",
    dueOn: (date) => `Due ${date}`,
    inDays: (days) => (days === 1 ? "in 1 day" : `in ${days} days`),
    dueToday: "due today",
    overdue: "deadline passed",
    both: "Modelo 130 and Modelo 303 together. Two returns, one deadline.",
    vatOnly: "Modelo 303 for the quarter.",
    incomeTaxOnly: "Modelo 130 for the quarter.",
    seeCalendar: "See the calendar",
    m130Name: "Modelo 130",
    m130Sub: "Income tax payment on account",
    m303Name: "Modelo 303",
    m303Sub: "VAT for the quarter",
    toPay: "to pay",
    toReturn: "negative result",
    carryForward: "to carry forward",
    nothing: "nothing to pay",
    income: "Income",
    expenses: "Expenses",
    net: "Net income",
    rate: "20% of net income",
    withheld: "Withheld by your clients",
    earlier: "Paid in earlier quarters",
    reduction: "Low-income reduction",
    floor: "Kept at zero (box 12)",
    negatives: "Earlier negative results",
    result: "Result",
    vatCharged: "VAT you charged",
    vatPaid: "VAT you paid",
    m130Assumption: "Cumulative since 1 January, assuming nothing was paid in quarters 1 to 3. Change it below.",
    m130Missing: "Mark your business movements with their VAT details and NEVIO fills this in.",
    m303Missing: "No VAT details in this quarter yet.",
    change130: "Change the figures",
    boxes303: "See the boxes",
    file303: "Download the file for the AEAT",
    details130: "Modelo 130 in detail",
    details303: "Modelo 303 in detail",
    detailsTotals: "Business movements in 2026",
    detailsHint: "Figures, boxes and sources",
    detailsAnnualReturn: (year) => `Yearly income tax return ${year}`,
    detailsAnnualReturnHint: "Who must file, the dates and your activity figures",
    detailsGestor: "Would you rather have a gestor file for you?",
    estimateNote: "Estimates from your own figures. NEVIO files nothing. Check them with your asesor.",
  },
  es: {
    title: (quarter, year) => `Trimestre ${quarter} de ${year}`,
    totalLabel: "Estimado a pagar",
    dueOn: (date) => `Plazo hasta el ${date}`,
    inDays: (days) => (days === 1 ? "queda 1 día" : `quedan ${days} días`),
    dueToday: "vence hoy",
    overdue: "plazo vencido",
    both: "Modelo 130 y Modelo 303 juntos. Dos declaraciones, un mismo plazo.",
    vatOnly: "El Modelo 303 del trimestre.",
    incomeTaxOnly: "El Modelo 130 del trimestre.",
    seeCalendar: "Ver el calendario",
    m130Name: "Modelo 130",
    m130Sub: "Pago a cuenta del IRPF",
    m303Name: "Modelo 303",
    m303Sub: "IVA del trimestre",
    toPay: "a pagar",
    toReturn: "resultado negativo",
    carryForward: "a compensar",
    nothing: "nada a pagar",
    income: "Ingresos",
    expenses: "Gastos",
    net: "Rendimiento neto",
    rate: "20 % del rendimiento",
    withheld: "Retenido por tus clientes",
    earlier: "Pagado en trimestres anteriores",
    reduction: "Reducción por rendimientos bajos",
    floor: "Se queda en cero (casilla 12)",
    negatives: "Resultados negativos anteriores",
    result: "Resultado",
    vatCharged: "IVA que cobraste",
    vatPaid: "IVA que pagaste",
    m130Assumption: "Acumulado desde el 1 de enero, suponiendo que no pagaste nada en los trimestres 1 a 3. Cámbialo abajo.",
    m130Missing: "Marca tus movimientos de actividad con sus datos de IVA y NEVIO lo rellena.",
    m303Missing: "Aún no hay datos de IVA en este trimestre.",
    change130: "Cambiar las cifras",
    boxes303: "Ver las casillas",
    file303: "Descargar el fichero para la AEAT",
    details130: "El Modelo 130 en detalle",
    details303: "El Modelo 303 en detalle",
    detailsTotals: "Movimientos de actividad en 2026",
    detailsHint: "Cifras, casillas y fuentes",
    detailsAnnualReturn: (year) => `Declaración de la Renta ${year}`,
    detailsAnnualReturnHint: "Quién debe presentarla, las fechas y las cifras de tu actividad",
    detailsGestor: "¿Prefieres que un gestor lo presente por ti?",
    estimateNote: "Estimaciones a partir de tus cifras. NEVIO no presenta nada. Revísalas con tu asesor.",
  },
};
