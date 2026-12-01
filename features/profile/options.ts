export const countryCodes = ["ES", "FR", "DE", "IT", "PT", "NL", "BE", "IE", "AT", "LU"] as const;
export const currencyCodes = ["EUR", "USD", "GBP", "CHF"] as const;
export const languageCodes = ["en", "es", "fr"] as const;
export const timezoneIds = [
  "Europe/Madrid",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Rome",
  "Europe/Lisbon",
  "Europe/Amsterdam",
  "Europe/Brussels",
  "Europe/Dublin",
  "Europe/Vienna",
  "Europe/Luxembourg",
  "UTC",
] as const;

export type CountryCode = (typeof countryCodes)[number];
export type CurrencyCode = (typeof currencyCodes)[number];
export type LanguageCode = (typeof languageCodes)[number];
export type TimezoneId = (typeof timezoneIds)[number];

const countryNames: Record<CountryCode, string> = {
  ES: "Spain",
  FR: "France",
  DE: "Germany",
  IT: "Italy",
  PT: "Portugal",
  NL: "Netherlands",
  BE: "Belgium",
  IE: "Ireland",
  AT: "Austria",
  LU: "Luxembourg",
};

const currencyNames: Record<CurrencyCode, string> = {
  EUR: "Euro",
  USD: "US dollar",
  GBP: "Pound sterling",
  CHF: "Swiss franc",
};

const languageNames: Record<LanguageCode, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
};

const timezoneNames: Record<TimezoneId, string> = {
  "Europe/Madrid": "Madrid",
  "Europe/Paris": "Paris",
  "Europe/Berlin": "Berlin",
  "Europe/Rome": "Rome",
  "Europe/Lisbon": "Lisbon",
  "Europe/Amsterdam": "Amsterdam",
  "Europe/Brussels": "Brussels",
  "Europe/Dublin": "Dublin",
  "Europe/Vienna": "Vienna",
  "Europe/Luxembourg": "Luxembourg",
  UTC: "UTC",
};

export const countryOptions = countryCodes.map((code) => ({ code, name: countryNames[code] }));
export const jurisdictionOptions = countryOptions;
export const jurisdictionCodes = countryCodes;
export const currencyOptions = currencyCodes.map((code) => ({ code, name: currencyNames[code] }));
export const languageOptions = languageCodes.map((code) => ({ code, name: languageNames[code] }));
export const timezoneOptions = timezoneIds.map((id) => ({ id, name: timezoneNames[id] }));

export const registrationStatuses = [
  { value: "not_registered", label: "Not registered" },
  { value: "registered", label: "Registered" },
  { value: "ended", label: "Registration ended" },
  { value: "unknown", label: "Not sure" },
] as const;

export type RegistrationStatus = (typeof registrationStatuses)[number]["value"];

export function isCountryCode(value: string): value is CountryCode {
  return (countryCodes as readonly string[]).includes(value);
}

export function countryName(code: string): string {
  return countryNames[code as CountryCode] ?? code;
}

export function currencyName(code: string): string {
  return currencyNames[code as CurrencyCode] ?? code;
}

export function languageName(code: string): string {
  return languageNames[code as LanguageCode] ?? code;
}

export function timezoneName(id: string): string {
  return timezoneNames[id as TimezoneId] ?? id;
}

export function registrationLabel(value: string): string {
  return registrationStatuses.find((status) => status.value === value)?.label ?? value;
}
