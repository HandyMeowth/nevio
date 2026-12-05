import { formatMinor } from "@/features/finance/money";
import type { UiLocale } from "@/lib/i18n/locale";

const months: Record<UiLocale, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
};

/** Short month name, from 1 (January) to 12. */
export function monthShort(month: number, locale: UiLocale): string {
  return months[locale][month - 1] ?? "";
}

/** The symbol a reader expects. A currency that is not here keeps its ISO code. */
const currencySymbols: Record<string, string> = { EUR: "\u20ac", USD: "$", GBP: "\u00a3" };

/** Money from minor units: "1,234.56 €" in English, "1.234,56 €" in Spanish. Text only, no arithmetic. */
export function formatMoney(minor: number, currency: string, locale: UiLocale): string {
  const code = currency.trim().toUpperCase();
  const symbol = currencySymbols[code];
  const english = formatMinor(minor, symbol ? "" : code);
  const amount = locale === "en" ? english : english.replace(/[.,]/g, (separator) => (separator === "," ? "." : ","));
  // A no-break space keeps the amount and its symbol on the same line.
  return symbol ? `${amount}\u00a0${symbol}` : amount;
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
