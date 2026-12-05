import type { UiLocale } from "@/lib/i18n/locale";

export type ActivityViewText = {
  netYear: string;
  chartTitle: string;
  chartHint: string;
  in: string;
  out: string;
  bestMonth: string;
  average: string;
  positiveMonths: (count: number, of: number) => string;
  ofIncome: (percent: number) => string;
  spendTitle: string;
  businessShare: string;
  tableTitle: string;
  tableHint: string;
};

export const activityViewText: Record<UiLocale, ActivityViewText> = {
  en: {
    netYear: "Net for the year",
    chartTitle: "Month by month",
    chartHint: "Money in and money out of each month. Hover a month for its net.",
    in: "In",
    out: "Out",
    bestMonth: "Best month",
    average: "Average net per month",
    positiveMonths: (count, of) => `${count} of ${of} months in the green`,
    ofIncome: (percent) => `${percent}% of income`,
    spendTitle: "Where the money goes",
    businessShare: "Business movements",
    tableTitle: "Every month in figures",
    tableHint: "Income, expenses, taxes and contributions, other, net",
  },
  es: {
    netYear: "Neto del año",
    chartTitle: "Mes a mes",
    chartHint: "Lo que entra y lo que sale cada mes. Pasa por un mes para ver su neto.",
    in: "Entra",
    out: "Sale",
    bestMonth: "Mejor mes",
    average: "Neto medio al mes",
    positiveMonths: (count, of) => `${count} de ${of} meses en positivo`,
    ofIncome: (percent) => `${percent} % de los ingresos`,
    spendTitle: "En qué se va el dinero",
    businessShare: "Movimientos de actividad",
    tableTitle: "Cada mes en cifras",
    tableHint: "Ingresos, gastos, impuestos y cotizaciones, otros, neto",
  },
};
