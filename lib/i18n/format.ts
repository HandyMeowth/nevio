import { formatMinor } from "@/features/finance/money";
import type { UiLocale } from "@/lib/i18n/locale";

const months: Record<UiLocale, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
};

/** Money from minor units: "1,234.56 EUR" in English, "1.234,56 EUR" in Spanish. Text only, no arithmetic. */
export function formatMoney(minor: number, currency: string, locale: UiLocale): string {
  const english = formatMinor(minor, currency);
  if (locale === "en") {
    return english;
  }
  return english.replace(/[.,]/g, (separator) => (separator === "," ? "." : ","));
}

/** Calendar date from a YYYY-MM-DD prefix, without a zoned Date conversion: "2 Dec 2026" or "2 dic 2026". */
export function formatDate(value: string, locale: UiLocale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const month = match ? months[locale][Number(match[2]) - 1] : undefined;
  if (!match || !month) {
    return locale === "es" ? "Fecha desconocida" : "Unknown date";
  }
  return `${Number(match[3])} ${month} ${match[1]}`;
}
