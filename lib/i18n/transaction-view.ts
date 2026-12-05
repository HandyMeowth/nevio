import type { UiLocale } from "@/lib/i18n/locale";

export type TransactionFilterId = "all" | "uncategorized" | "unreviewed" | "business" | "personal" | "missingVat";

export const transactionViewText: Record<
  UiLocale,
  { filters: Record<TransactionFilterId, string>; toCheck: string; edit: string; noneInFilter: string; addExpense: string; addExpenseHint: string; moreFilters: string; moreFiltersHint: string; wholeAccount: string; wholeAccountHint: string }
> = {
  en: {
    filters: { all: "All", uncategorized: "Unlabeled", unreviewed: "To review", business: "Business", personal: "Personal", missingVat: "No VAT details" },
    toCheck: "To check",
    edit: "Edit",
    noneInFilter: "No movement in this filter.",
    addExpense: "Add an expense by hand",
    addExpenseHint: "Your contribution, a receipt, a cash payment",
    moreFilters: "More filters",
    moreFiltersHint: "Account, category, dates, search",
    wholeAccount: "Mark a whole account",
    wholeAccountHint: "Business or personal, in one go",
  },
  es: {
    filters: { all: "Todos", uncategorized: "Sin etiqueta", unreviewed: "Por revisar", business: "Actividad", personal: "Personal", missingVat: "Sin datos de IVA" },
    toCheck: "Revisar",
    edit: "Editar",
    noneInFilter: "Ningún movimiento en este filtro.",
    addExpense: "Añadir un gasto a mano",
    addExpenseHint: "Tu cuota, un ticket, un pago en efectivo",
    moreFilters: "Más filtros",
    moreFiltersHint: "Cuenta, categoría, fechas, búsqueda",
    wholeAccount: "Marcar una cuenta entera",
    wholeAccountHint: "Actividad o personal, de una vez",
  },
};
