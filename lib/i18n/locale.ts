/** Languages the signed-in screens are written in. Any other saved preference falls back to English. */
export const uiLocales = ["en", "es"] as const;

export type UiLocale = (typeof uiLocales)[number];

export function uiLocale(value: string | null | undefined): UiLocale {
  return value === "es" ? "es" : "en";
}
