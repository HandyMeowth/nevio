import type { UiLocale } from "@/lib/i18n/locale";

export type ActivityText = {
  eyebrow: string;
  title: string;
  intro: string;
  year: string;
  show: string;
  loadFailed: string;
  empty: (year: number) => string;
  importCsv: string;
  note: string;
  monthsTitle: (currency: string) => string;
  months: readonly string[];
  month: string;
  income: string;
  expenses: string;
  taxSocial: string;
  other: string;
  net: string;
  total: string;
  businessTitle: string;
  businessNote: string;
  businessIn: string;
  businessOut: string;
  categoriesTitle: string;
  category: string;
  movements: string;
  amount: string;
  noOutflows: string;
};

export const activityText: Record<UiLocale, ActivityText> = {
  en: {
    eyebrow: "Activity",
    title: "Income and expenses by month",
    intro: "Your bank movements of one year, month by month. These are bank labels and bank dates, not tax figures.",
    year: "Year",
    show: "Show",
    loadFailed: "The activity could not be read.",
    empty: (year) => `No movements in ${year}.`,
    importCsv: "Import a CSV",
    note: "Transfers between your own accounts are left out. Suggested categories that you have not confirmed are included.",
    monthsTitle: (currency) => `Month by month · ${currency}`,
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    month: "Month",
    income: "Income",
    expenses: "Expenses",
    taxSocial: "Tax and social payments",
    other: "Other",
    net: "Net",
    total: "Year",
    businessTitle: "Movements marked as business",
    businessNote: "Receipts and payments you marked as business on the Transactions page. They include VAT.",
    businessIn: "Business receipts",
    businessOut: "Business payments",
    categoriesTitle: "Where the money went",
    category: "Category",
    movements: "Movements",
    amount: "Amount",
    noOutflows: "No expense or tax payment this year.",
  },
  es: {
    eyebrow: "Actividad",
    title: "Ingresos y gastos por mes",
    intro: "Tus movimientos bancarios de un año, mes a mes. Son etiquetas y fechas del banco, no cifras fiscales.",
    year: "Año",
    show: "Mostrar",
    loadFailed: "No se ha podido leer la actividad.",
    empty: (year) => `No hay movimientos en ${year}.`,
    importCsv: "Importar un CSV",
    note: "Los traspasos entre tus propias cuentas quedan fuera. Se incluyen las categorías sugeridas que no has confirmado.",
    monthsTitle: (currency) => `Mes a mes · ${currency}`,
    months: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
    month: "Mes",
    income: "Ingresos",
    expenses: "Gastos",
    taxSocial: "Impuestos y cotizaciones",
    other: "Otros",
    net: "Neto",
    total: "Año",
    businessTitle: "Movimientos marcados como actividad",
    businessNote: "Cobros y pagos que marcaste como actividad en la página Movimientos. Incluyen el IVA.",
    businessIn: "Cobros de la actividad",
    businessOut: "Pagos de la actividad",
    categoriesTitle: "A dónde fue el dinero",
    category: "Categoría",
    movements: "Movimientos",
    amount: "Importe",
    noOutflows: "No hay gastos ni pagos de impuestos este año.",
  },
};
