import { currencyName, timezoneName } from "@/features/profile/options";
import type { UiLocale } from "@/lib/i18n/locale";

const spanishCurrencies: Record<string, string> = {
  EUR: "Euro",
  USD: "Dólar estadounidense",
  GBP: "Libra esterlina",
  CHF: "Franco suizo",
};

const spanishTimezones: Record<string, string> = {
  "Europe/Madrid": "Madrid",
  "Europe/Paris": "París",
  "Europe/Berlin": "Berlín",
  "Europe/Rome": "Roma",
  "Europe/Lisbon": "Lisboa",
  "Europe/Amsterdam": "Ámsterdam",
  "Europe/Brussels": "Bruselas",
  "Europe/Dublin": "Dublín",
  "Europe/Vienna": "Viena",
  "Europe/Luxembourg": "Luxemburgo",
  UTC: "UTC",
};

export function currencyLabel(code: string, locale: UiLocale): string {
  return locale === "es" ? (spanishCurrencies[code] ?? currencyName(code)) : currencyName(code);
}

export function timezoneLabel(id: string, locale: UiLocale): string {
  return locale === "es" ? (spanishTimezones[id] ?? timezoneName(id)) : timezoneName(id);
}
