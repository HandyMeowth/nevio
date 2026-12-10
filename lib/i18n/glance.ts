import type { UiLocale } from "@/lib/i18n/locale";

export type GlanceText = {
  yearTitle: (year: number) => string;
  note: string;
  income: string;
  expenses: string;
  taxSocial: string;
  other: string;
  net: string;
  chartTitle: string;
  chartSummary: (year: number) => string;
  incomeLegend: string;
  expenseLegend: string;
  months: readonly string[];
  empty: string;
  importCsv: string;
  seeActivity: string;
  deadlinesTitle: string;
  deadline: (model: string, quarter: number, year: number) => string;
  inDays: (days: number) => string;
  seeCalendar: string;
};

export const glanceText: Record<UiLocale, GlanceText> = {
  en: {
    yearTitle: (year) => `Your year ${year}`,
    note: "From your bank movements, by bank label. Not tax figures.",
    income: "Income",
    expenses: "Expenses",
    taxSocial: "Taxes and contributions",
    other: "Other movements",
    net: "Net",
    chartTitle: "Income and expenses by month",
    chartSummary: (year) => `Income and expenses of each month of ${year}, from your bank movements.`,
    incomeLegend: "Income",
    expenseLegend: "Expenses",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    empty: "No movement this year yet. Import a bank CSV to see your figures.",
    importCsv: "Import a CSV",
    seeActivity: "See the detail",
    deadlinesTitle: "Next filing dates",
    deadline: (model, quarter, year) => `Modelo ${model} · Q${quarter} ${year}`,
    inDays: (days) => (days === 0 ? "today" : days === 1 ? "in 1 day" : `in ${days} days`),
    seeCalendar: "See the calendar",
  },
  es: {
    yearTitle: (year) => `Tu año ${year}`,
    note: "Según tus movimientos bancarios, por etiqueta. No son cifras fiscales.",
    income: "Ingresos",
    expenses: "Gastos",
    taxSocial: "Impuestos y cotizaciones",
    other: "Otros movimientos",
    net: "Neto",
    chartTitle: "Ingresos y gastos por mes",
    chartSummary: (year) => `Ingresos y gastos de cada mes de ${year}, según tus movimientos bancarios.`,
    incomeLegend: "Ingresos",
    expenseLegend: "Gastos",
    months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    empty: "Aún no hay movimientos este año. Importa un CSV del banco para ver tus cifras.",
    importCsv: "Importar un CSV",
    seeActivity: "Ver el detalle",
    deadlinesTitle: "Próximas fechas",
    deadline: (model, quarter, year) => `Modelo ${model} · T${quarter} ${year}`,
    inDays: (days) => (days === 0 ? "hoy" : days === 1 ? "en 1 día" : `en ${days} días`),
    seeCalendar: "Ver el calendario",
  },
};
