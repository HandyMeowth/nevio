import type { UiLocale } from "@/lib/i18n/locale";

export const documentViewText: Record<UiLocale, { total: (count: number) => string; attached: (count: number) => string; loose: (count: number) => string; addedOn: (date: string) => string }> = {
  en: {
    total: (count) => (count === 1 ? "1 document" : `${count} documents`),
    attached: (count) => `${count} attached to a movement`,
    loose: (count) => `${count} still loose`,
    addedOn: (date) => `Added ${date}`,
  },
  es: {
    total: (count) => (count === 1 ? "1 justificante" : `${count} justificantes`),
    attached: (count) => `${count} asociados a un movimiento`,
    loose: (count) => `${count} sin asociar`,
    addedOn: (date) => `Añadido el ${date}`,
  },
};
