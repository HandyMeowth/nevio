import type { UiLocale } from "@/lib/i18n/locale";

export type ShortcutId = "transactions" | "invoices" | "taxes" | "social-security" | "calendar" | "copilot" | "savings";

export const overviewShortcutText: Record<UiLocale, { title: string; hints: Record<ShortcutId, string> }> = {
  en: {
    title: "Go to",
    hints: {
      transactions: "Label and check your bank movements",
      invoices: "Issue an invoice and see who still owes you",
      taxes: "Modelo 130 and 303 for the quarter",
      "social-security": "Your RETA bracket and contribution",
      calendar: "Every filing date of the year",
      copilot: "Ask about your own figures",
      savings: "What you could pay less this year",
    },
  },
  es: {
    title: "Ir a",
    hints: {
      transactions: "Etiqueta y revisa tus movimientos",
      invoices: "Emite facturas y mira qué te deben",
      taxes: "Modelo 130 y 303 del trimestre",
      "social-security": "Tu tramo y tu cuota del RETA",
      calendar: "Todas las fechas del año",
      copilot: "Pregunta sobre tus propias cifras",
      savings: "Lo que podrías pagar de menos este año",
    },
  },
};
